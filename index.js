
require('dotenv').config();
const {
    Client,
    GatewayIntentBits,
    ChannelType,
    PermissionsBitField,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
    Events
} = require('discord.js');

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

client.once('ready', () => {
    console.log(`Bot aktif: ${client.user.tag}`);
});

client.on('ready', async () => {
    const channel = await client.channels.fetch("1485254323481874502");

    const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
            .setCustomId('ticket_select')
            .setPlaceholder('Select a ticket type')
            .addOptions([
                { label: 'Technical Support', value: 'support' },
                { label: 'Purchase', value: 'purchase' },
                { label: 'Bug Report', value: 'bug' },
                { label: 'Partnership', value: 'partner' }
            ])
    );

    channel.send({
        content: "🎫 Create a ticket by selecting a category:",
        components: [menu]
    });
});

client.on(Events.InteractionCreate, async interaction => {
    if (interaction.isStringSelectMenu()) {
        if (interaction.customId === 'ticket_select') {
            const type = interaction.values[0];

            const channel = await interaction.guild.channels.create({
                name: `ticket-${type}-${interaction.user.username}`,
                type: ChannelType.GuildText,
                permissionOverwrites: [
                    {
                        id: interaction.guild.id,
                        deny: [PermissionsBitField.Flags.ViewChannel]
                    },
                    {
                        id: interaction.user.id,
                        allow: [
                            PermissionsBitField.Flags.ViewChannel,
                            PermissionsBitField.Flags.SendMessages
                        ]
                    }
                ]
            });

            const closeButton = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('close_ticket')
                    .setLabel('Close Ticket')
                    .setStyle(ButtonStyle.Danger)
            );

            await channel.send({
                content: `Ticket Type: **${type}**\nUser: ${interaction.user}`,
                components: [closeButton]
            });

            await interaction.reply({
                content: `Your ticket has been created: ${channel}`,
                ephemeral: true
            });
        }
    }

    if (interaction.isButton()) {
        if (interaction.customId === 'close_ticket') {
            await interaction.channel.delete();
        }
    }
});

client.login(process.env.TOKEN);
