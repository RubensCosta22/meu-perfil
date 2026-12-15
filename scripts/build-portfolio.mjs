import {cp, rm} from 'node:fs/promises';

const source = new URL('../meu-perfil-v2/dist/', import.meta.url);
const output = new URL('../out/', import.meta.url);

await rm(output, {recursive: true, force: true});
await cp(source, output, {recursive: true});
