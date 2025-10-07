import * as SQLite from 'expo-sqlite';
let datab = null;

export async function getDb(){
    if(!datab){
        datab = await SQLite.openDatabaseAsync('decool2.db');
    }
     return datab;
}