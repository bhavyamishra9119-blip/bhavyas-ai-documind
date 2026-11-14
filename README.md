# 📄 Bhavya's AI DocuMind

Intelligent multi-document analysis and retrieval-augmented generation (RAG) platform. Allows users to upload PDFs, DOCX, and text documents to query them using contextual semantic search.

---

## 📂 File & Folder Structure — Direct Edit Guide

| File / Folder | What It Does | When to Edit |
| :--- | :--- | :--- |
| `index.html` | Document upload zone & Q&A split-view | Edit layout, sidebar file list, and chat prompt area |
| `style.css` | Modern frosted glass & document viewer UI | Adjust styling, document cards, and reading mode |
| `app.js` | PDF parsing, chunking, and local search | Edit document ingestion, client-side indexing, and prompt assembly |
| `api/rag.js` | Serverless vector embedding & LLM synthesis | Adjust embedding model, top-k chunk retrieval, or prompt template |
| `package.json` | Project metadata and serverless dependencies | Update backend npm packages if needed |

---

## 🚀 How to Run Locally

Open `index.html` in your browser or run:
```bash
npx serve "C:\Users\bhavy\OneDrive\Desktop\Bhavya'a AI DocuMind"
```

---

## 🌐 Production Deployment

- **Live URL**: [https://bhavyas-documind.vercel.app](https://bhavyas-documind.vercel.app)
