const express = require('express');
const { MongoClient } = require('mongodb');
let clientDb;

let count;

const app = express();
const PORT = process.env.PORT || 80;

const MONGO_URI = process.env.NODE_ENV === 'production' ? 
`mongodb://${ process.env.MONGO_USERNAME }:${ process.env.MONGO_PWD }@db:27017/test?authSource=admin` : 
`mongodb://db:27017/test`;

const client = new MongoClient(MONGO_URI);
let countCollection;

async function connectDB() {
try {
    await client.connect();
    await client.db('admin').command({ ping:1 });
    console.log('CONNEXION DB OK');
    clientDb = client;
    countCollection = client.db('test').collection('count');
} catch (err) {
    console.error('Erreur connexion DB', err);
    process.exit(1);
}
}
connectDB();

app.get('/api/count', async (req, res) => {
    try {
        const doc = await countCollection.findOneAndUpdate({}, {$inc: { count: 1 } },
            { returnDocument: 'after', upsert: true });
            res.status(200).json(doc?.count || 0);
    } catch (err) {
        res.status(500).json({ err: 'Erreur serveur'});
    }
})

app.use((req, res) => {
    res.status(404).end();
})

const Server = app.listen(PORT, () => console.log(`Serveur API démarré sur le port ${PORT}`));

process.addListener('SIGINT', () => {
    Server.close((err) => {
        if (err) {
            process.exit(1);
        } else {
           if (clientDb) {
            clientDb.close((err) => process.exit(err ? 1 : 0));
           } else { 
            process.exit(0);
           }
        }
    })
})