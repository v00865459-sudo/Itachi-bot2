const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys')
const http = require('http')
const NUMERO = '18298890891'
http.createServer((req,res)=>res.end('Bot Activo')).listen(process.env.PORT || 10000)
async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('./session2')
  const sock = makeWASocket({ auth: state, printQRInTerminal: false })
  sock.ev.on('creds.update', saveCreds)
  if (!state.creds.registered) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(NUMERO)
        console.log('=== TU CODIGO ES: ' + code + ' ===')
      } catch(e) { console.log('Error codigo: ' + e.message) }
    }, 3000)
  }
  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect } = u
    if (connection === 'close') {
      let reason = lastDisconnect?.error?.output?.statusCode
      if (reason !== DisconnectReason.loggedOut) setTimeout(start, 3000)
    }
    if (connection === 'open') console.log('✅ Vinculado')
  })
  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0]
    if (!m.message || m.key.fromMe) return
    const from = m.key.remoteJid
    const body = m.message.conversation || m.message.extendedTextMessage?.text || ''
    if (!body.startsWith('.')) return
    const comando = body.slice(1).trim().split(' ')[0].toLowerCase()
    if (comando === 'menu') {
      await sock.sendMessage(from, { text: '*🤖 MENU ITACHI BOT*\n\n👹 Owner: Pérez 👹\n👹 Dueño: Pérez 👹\n👑 Creador: Pérez 👹\n\n• .menu\n• .owner' }, { quoted: m })
    }
    if (comando === 'owner') {
      await sock.sendMessage(from, { text: '👹 Owner: Pérez 👹' }, { quoted: m })
    }
  })
}
start()