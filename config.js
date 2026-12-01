import fs from 'fs';
import path from 'path';
import ini from 'ini';

export function get_config() {
    const CONFIG_PATH = path.join(process.cwd(), 'config.ini');
    const defaultConfig = {
        CHANNEL: '',
        PATH: '',
        USERNAME: '',
        PASSWORD: '',
        
        OBS_SOURCE_NAME: 'hl1_vox',
        OBS_TEXT_SOURCE_NAME: 'hl1_vox_text',
        OBS_HOST: 'ws://127.0.0.1:4455',
        OBS_PASSWORD: '',

        COMMAND: '!vox',
        BLACKLIST: 'vox_login',
        START_MESSAGE: 'doop _comma activated',
        DEEOO_REPLACE: '⚠',

        COOLDOWN: 3000,
        USER_COOLDOWN: 8000,

        REJECT_CHARS: "!@#$%^&*(){}[]\\|<>/?:;\'\"`~",
    };

    if (!fs.existsSync(CONFIG_PATH)) {
        const defaultIni = ini.encode(defaultConfig, { whitespace: true });
        fs.writeFileSync(CONFIG_PATH, defaultIni);
        console.log('');
        console.log('created config.ini')
        console.log('');
        return false;
    }

    const config = ini.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    return config;
}

export function get_phases() {
    const default_phrases = `# half life 1

!?! agent coomer report to topside tactical operations center,
!! unauthorized biological forms detected in sector c,
!?! emergency cleanup team to biological waste processing plant,
maintenance team yellow, please service relay 394,
!! !! primary Antenna failure detected,
!!! !!! !!! cross dimensional portal device power level is 120 percent,
!!! !!! !!! . lambda complex personnel, primary core activated,
!! !! message for gordon freeman, you will not escape this time,
!!! !!! radiation leak detected in primary antenna area,
5,. 4,. 3,. 2,. 1,. lockout activated,
!! !! . attention. black mesa announcement system now under military command`;

    const PHRASES_PATH = path.join(process.cwd(), 'phrases.txt');
    if (!fs.existsSync(PHRASES_PATH)) {
        fs.writeFileSync(PHRASES_PATH, default_phrases);
        console.log('');
        console.log('created phrases.txt')
        console.log('');
    }

    const phrases = fs.readFileSync(PHRASES_PATH, 'utf-8');
    return phrases.split(/\r\n|\n|\r/).filter(s=>s.length>0 && !s.startsWith('#'));
}
