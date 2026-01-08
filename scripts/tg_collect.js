#!/usr/bin/env node
'use strict';

const https = require('https');
const fs = require('fs');
const path = require('path');

const token = process.env.TG_BOT_TOKEN;
const chatIdFilter = process.env.TG_CHAT_ID;
const outputPath = process.env.TG_OUTPUT || path.join(process.cwd(), 'tg_messages.json');
const offset = process.env.TG_OFFSET;

if (!token) {
  console.error('Missing TG_BOT_TOKEN environment variable.');
  process.exit(1);
}

function buildUrl() {
  const params = new URLSearchParams();
  if (offset) {
    params.set('offset', offset);
  }
  params.set('timeout', '0');
  return `https://api.telegram.org/bot${token}/getUpdates?${params.toString()}`;
}

function requestJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            resolve(parsed);
          } catch (err) {
            reject(err);
          }
        });
      })
      .on('error', (err) => {
        reject(err);
      });
  });
}

function normalizeMessages(updates) {
  return updates
    .map((update) => {
      const message = update.message || update.channel_post || update.edited_message;
      if (!message) {
        return null;
      }
      return {
        update_id: update.update_id,
        message_id: message.message_id,
        chat_id: message.chat && message.chat.id,
        chat_title: message.chat && message.chat.title,
        sender: message.from && message.from.username,
        sender_id: message.from && message.from.id,
        text: message.text || message.caption || '',
        date: message.date ? new Date(message.date * 1000).toISOString() : null,
        raw: message,
      };
    })
    .filter((item) => item && (!chatIdFilter || String(item.chat_id) === String(chatIdFilter)));
}

async function run() {
  const url = buildUrl();
  const result = await requestJson(url);
  if (!result.ok) {
    console.error('Telegram API error:', result);
    process.exit(1);
  }

  const messages = normalizeMessages(result.result || []);
  const payload = {
    fetched_at: new Date().toISOString(),
    count: messages.length,
    next_offset:
      result.result && result.result.length
        ? result.result[result.result.length - 1].update_id + 1
        : null,
    messages,
  };

  fs.writeFileSync(outputPath, JSON.stringify(payload, null, 2));
  console.log(`Saved ${messages.length} messages to ${outputPath}`);
}

run().catch((err) => {
  console.error('Failed to collect Telegram messages:', err);
  process.exit(1);
});
