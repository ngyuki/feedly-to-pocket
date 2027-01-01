import { promises as fs } from 'fs'
import * as path from 'path'
import { SSM } from '@aws-sdk/client-ssm'
import { config } from './config'
import { FeedlyToken, RaindropToken } from './types'

type StoredToken = {
    token: FeedlyToken,
    expires_at: number;
};

type StoredRaindropToken = {
    token: RaindropToken,
    expires_at: number;
};

const ssm = new SSM();

async function save(name: string, data: unknown) {
    if (config.store_mode === 'local') {
        const full = path.resolve('./data', name.replace(/^\/+/, '').replaceAll('/', '-'));
        await fs.writeFile(full, JSON.stringify(data));
    } else {
        await ssm.putParameter({
            Name: name,
            Type: 'String',
            Value: JSON.stringify(data),
            Overwrite: true,
        });
    }
}

async function load(name: string): Promise<unknown> {
    if (config.store_mode === 'local') {
        const full = path.resolve('./data', name.replace(/^\/+/, '').replaceAll('/', '-'));
        const content = await fs.readFile(full, { encoding: 'utf-8'});
        return JSON.parse(content);
    } else {
        const content = await ssm.getParameter({Name: name});
        if (!content.Parameter || !content.Parameter.Value) {
            throw new Error(`unable get parameter ... ${name}`);
        }
        return JSON.parse(content.Parameter.Value);
    }
}

export async function save_access_token(token: FeedlyToken) {
    const data: StoredToken = {
        token: token,
        expires_at: new Date().getTime() + token.expires_in * 1000 / 2,
    };
    await save(config.ssm_parameter_feedly, data);
}

export async function load_access_token() {
    const data = await load(config.ssm_parameter_feedly) as StoredToken;
    let expired = new Date().getTime() > data.expires_at;
    return { token: data.token, expired };
}

export async function save_raindrop_access_token(token: RaindropToken) {
    const data: StoredRaindropToken = {
        token: token,
        expires_at: new Date().getTime() + token.expires_in * 1000 / 2,
    };
    await save(config.ssm_parameter_raindrop, data);
}

export async function load_raindrop_access_token() {
    const data = await load(config.ssm_parameter_raindrop) as StoredRaindropToken;
    let expired = new Date().getTime() > data.expires_at;
    return { token: data.token, expired };
}
