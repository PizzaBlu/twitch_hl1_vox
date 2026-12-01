import fs from 'fs';
import path from 'path';
import ini from 'ini';

import { fileURLToPath } from 'node:url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function get_config() {
    const CONFIG_PATH = path.join(__dirname, 'config.ini');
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
    const default_phrases = '# custom phrases';

    const HL1_PHRASES_PATH = path.join(__dirname, 'phrases_hl1.txt');
    const CUSTOM_PHRASES_PATH = path.join(__dirname, 'phrases_custom.txt');

    if (!fs.existsSync(CUSTOM_PHRASES_PATH)) {
        fs.writeFileSync(CUSTOM_PHRASES_PATH, default_phrases);
        console.log('');
        console.log('created phrases.txt')
        console.log('');
    }

    let phrases = [
        fs.readFileSync(HL1_PHRASES_PATH, 'utf-8'),
        fs.readFileSync(CUSTOM_PHRASES_PATH, 'utf-8'),
    ].join('\n');

    return phrases.split(/\r\n|\n|\r/).filter(s=>s.length>0 && !s.startsWith('#'));
}
