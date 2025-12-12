import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { ethers } from 'ethers';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const RPC = process.env.RPC_URL || 'http://127.0.0.1:8545';
const PRIVATE_KEY = process.env.PRIVATE_KEY || '';
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || '';

if (!CONTRACT_ADDRESS) {
  console.warn('Warning: CONTRACT_ADDRESS not set in .env');
}

const provider = new ethers.providers.JsonRpcProvider(RPC);
let signer: ethers.Signer | undefined = undefined;
if (PRIVATE_KEY) {
  signer = new ethers.Wallet(PRIVATE_KEY, provider);
}

// Load compiled artifact (requires `npx hardhat compile` before running)
const artifactPath = require('path').resolve(__dirname, '..', 'artifacts', 'contracts', 'contractApi.sol', 'contractApi.json');
const artifact = require(artifactPath);
const contract = new ethers.Contract(CONTRACT_ADDRESS, artifact.abi, signer || provider);

app.post('/products', async (req, res) => {
  try {
    const { name, price, quantity } = req.body;
    if (!name) return res.status(400).json({ error: 'name required' });
    if (!signer) return res.status(400).json({ error: 'Server missing signer (PRIVATE_KEY)' });
    const tx = await contract.connect(signer).createProduct(name, price || 0, quantity || 0);
    const receipt = await tx.wait();
    // try to find ProductCreated event
    const event = receipt.events?.find((e: any) => e.event === 'ProductCreated');
    const id = event ? event.args[0].toString() : null;
    res.json({ txHash: receipt.transactionHash, id });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/products', async (_req, res) => {
  try {
    const products = await contract.getAllProducts();
    // products is array of tuples; map to plain objects
    const mapped = products.map((p: any) => ({ id: p.id.toString(), name: p.name, price: p.price.toString(), quantity: p.quantity.toString() }));
    res.json(mapped);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/products/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const p = await contract.getProduct(id);
    res.json({ id, name: p[0], price: p[1].toString(), quantity: p[2].toString() });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/products/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { name, price, quantity } = req.body;
    if (!signer) return res.status(400).json({ error: 'Server missing signer (PRIVATE_KEY)' });
    const tx = await contract.connect(signer).updateProduct(id, name || '', price || 0, quantity || 0);
    const receipt = await tx.wait();
    res.json({ txHash: receipt.transactionHash });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/products/:id', async (req, res) => {
  try {
    const id = req.params.id;
    if (!signer) return res.status(400).json({ error: 'Server missing signer (PRIVATE_KEY)' });
    const tx = await contract.connect(signer).deleteProduct(id);
    const receipt = await tx.wait();
    res.json({ txHash: receipt.transactionHash });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
