import tmi from 'tmi.js';
import {get_config, get_phases} from './config.js';
import {get_vox_words} from './files.js';
import {OBSQueue} from './obs.js';
import {from_string} from './numbers.js';
import chalk from 'chalk';

// CONFIG
const config = get_config();
const phrases = get_phases();

if (config === false) {
    process.exit();
}

// WORD REPLACEMENT
const replace_patterns = [
    [' _comma',     ','],
    [' _period',    /(?<!\d)\.(?!\d)/g],
];

const replace_words = [
    ['bizwarn',    '!!!', 'biz', 'bizz', 'wee'],
    ['buzwarn',    '!!', 'buz', 'buzz', 'buzzer'],

    ['deeoo',      '???', '!??', '?!!', '??!', '!!?'],
    ['dadeda',     '!?!', '?!?'],

    ['doop',       '??', 'boop'],
    ['bloop',      '!?',  '?!'],
    
    ['3.14159',         'pi'],
    ['gordon freeman',  'gf'],
    ['biological',      'bio'],
    ['biohazard',       'biohaz'],
    ['containment',     'contain'],
    ['environment',     'env'],
];

let last = 0;
const user_last = {};

// VOX WORDS
const vox_words = get_vox_words(
    config.PATH,
    config.BLACKLIST.split(',').map(x=>x.trim()),
);

function get_files(parts) {
    return parts.map(word=>vox_words[word]);
}

// OBS
const obs = new OBSQueue(config);
await obs.connect();

// TWITCH BOT
const login =
    config.USERNAME &&
    config.PASSWORD &&
    config.USERNAME.length > 0 &&
    config.PASSWORD.length > 0
    ;

const tmi_conf = {
	channels: [config.CHANNEL],
};
if (login) {
    tmi_conf.identity = {
        username: config.USERNAME,
        password: config.PASSWORD,
    }
    tmi_conf.options = {debug:true};
}

const client = new tmi.Client(tmi_conf);
await client.connect();

async function send(message) {
    if (login) {
        try {
            await client.say(config.CHANNEL, message);
        } catch (err) {
            console.error(err);
        }
    } else {
        console.log(chalk.gray(message));
    }
}

const phases_history = ['','','','',''];
function preprocess(message) {
    let msg = message.toLowerCase();
    let parts = msg.split(' ');

    const command = parts.shift();
    if (command != config.COMMAND) return "";
    msg = parts.join(' ');

    if (parts[0] == 'random') {
        do {
            msg = phrases[Math.floor(Math.random() * phrases.length)];
        } while (phases_history.includes(msg));
        phases_history.shift();
        phases_history.push(msg);
    }

    for (const [target, ...words] of replace_words) {
        for (const word of words) {
            const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            msg = msg.replace(new RegExp(`(?<!\\S)${escaped}(?!\\S)`, 'g'), target);
        }
    }
    for (const [target, ...patterns] of replace_patterns) {
        for (const pattern of patterns) msg = msg.replaceAll(pattern, target);
    }

    return msg
        .split(' ')
        .flatMap(from_string)
        .filter(x=>String(x).length>0)
        .join(' ');
}

client.on('message', (channel, tags, message, self) => {
    if (self) return;

    if (!message.startsWith(config.COMMAND)) return;

    const msg = preprocess(message);
    const user = tags.username;
    const display_name = tags['display-name'];
    const irc = `${msg} (${display_name})`;

    // reject conditions
    {
        if (msg.length === 0) return;

        if (config.REJECT_CHARS.split('').some(s=>msg.includes(s))) {
            console.log(chalk.yellow('igonring message with symbols:'), irc);
            return;
        }

        if (!(user in user_last)) user_last[user] = 0;
    }

    const parts = msg.split(' ');
    if (parts.every(word=>Object.keys(vox_words).includes(word))) {
        if (Date.now()-user_last[user] < config.USER_COOLDOWN) {
            console.log(chalk.yellow('skipped due to user cooldown:'), irc);
            return;
        }
        if (Date.now()-last < config.COOLDOWN) {
            console.log(chalk.yellow('skipped due to global cooldown:'), irc);
            return;
        }

        console.log(chalk.blueBright('speaking:'), irc);

        last = Date.now();
        user_last[user] = Date.now();

        obs.play(get_files(parts));
    } else {
        console.log(chalk.yellow('rejected due to missing words:'), irc);
    }
});

obs.play(get_files(config.START_MESSAGE.split(' ')));
