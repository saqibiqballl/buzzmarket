const fs = require('fs');
const path = require('path');

function createFile(folderPath, fileName, content = '') {
  const fullPath = path.join(folderPath, fileName);
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log(`✅ File created at: ${fullPath}`);
}


function deleteFile(folderPath, fileName) {
  const fullPath = path.join(folderPath, fileName);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
    console.log(`🗑️ File deleted: ${fullPath}`);
  } else {
    console.log(`⚠️ File not found: ${fullPath}`);
  }
}

function readFile(folderPath, fileName) {
  const fullPath = path.join(folderPath, fileName);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    console.log(`📄 File content:\n${content}`);
    return content;
  } else {
    console.log(`⚠️ File not found: ${fullPath}`);
    return null;
  }
}

function saveBinaryFile(folderPath, fileName, buffer) {
  // Ensure folder exists
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }

  const fullPath = path.join(folderPath, fileName);
  fs.writeFileSync(fullPath, buffer);
  console.log(`📄 Saved PDF to: ${fullPath}`);
}

module.exports = {
  saveBinaryFile,
  createFile,
  deleteFile,
  readFile
};
