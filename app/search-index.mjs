// Keep generated search shards in one archive in Git. Serve each JSON independently.
import {brotliCompressSync, brotliDecompressSync, constants} from 'node:zlib';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';

const dir=new URL('./public/data/rag/',import.meta.url), archive=new URL('./search-index.br',import.meta.url);
export function pack(manifest,terms,docs){
  const data=JSON.stringify([manifest,terms,docs]);
  writeFileSync(archive,brotliCompressSync(data,{params:{[constants.BROTLI_PARAM_QUALITY]:6}}));
}
export function unpack(){
  const [manifest,terms,docs]=JSON.parse(brotliDecompressSync(readFileSync(archive)).toString());
  mkdirSync(dir,{recursive:true});
  for(const [name,rows] of [['terms',terms],['docs',docs]])
    rows.forEach((row,i)=>writeFileSync(new URL(name+'-'+i+'.json',dir),row));
  writeFileSync(new URL('manifest.json',dir),manifest);
}
