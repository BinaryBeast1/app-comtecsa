const mammoth = require('mammoth');
const path = require('path');

mammoth.convertToHtml({path: 'ITS-LSD-001.docx'})
  .then(result => {
    console.log('=== CONTENIDO DEL DOCUMENTO ===\n');
    console.log(result.value);
    if (result.messages.length > 0) {
      console.log('\n=== MENSAJES ===');
      result.messages.forEach(m => console.log(m));
    }
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
