import React, { useState, useEffect } from "react";
import useWebSocket from "react-use-websocket";
import { toast } from "react-toastify";

import Button from "./Button";
import Alert from "./Alert";

const GridBotPanel = () => {
    const [socketUrl, setSocketUrl] = useState('ws://localhost:8080');
    const [reconnectIndex, setReconnectIndex] = useState(0);
    const [botConnected, setBotConnected] = useState(false);

    const { sendMessage, lastMessage, readyState, sendJsonMessage, getWebSocket } = useWebSocket(`${socketUrl}?reconnect=${reconnectIndex}`, {
        onOpen: () => {
            setBotConnected(true)
            toast.info("Bot connected")
        },
        onError: () => {
            setBotConnected(false)
            toast.error("Bot connection failed")
        },
        shouldReconnect: () => false
    })

    const handleManualReconnect = () => {
        getWebSocket()?.close();
        setReconnectIndex(prev => prev + 1);
    };

    const [bot, setBot] = useState("");
    const [tradingPair, setTradingPair] = useState("");
    const [customPair, setCustomPair] = useState("");
    const [levels, setLevels] = useState("");
    const [baseSpacing, setBaseSpacing] = useState("");
    const [baseOrderSize, setBaseOrderSize] = useState("");
    const [leverage, setLeverage] = useState("");
    const [marginMode, setMarginMode] = useState("");

    const getMarginModes = () => {
        if (bot === "bitget") {
            return [
                { label: "Crossed", value: "crossed" },
                { label: "Isolated", value: "isolated" },
            ];
        }
        return [
            { label: "Cross", value: "cross" },
            { label: "Isolated", value: "isolated" },
        ];
    };

    const tradingPairs = [
        "BTC-USDT",
        "ETH-USDT",
        "SOL-USDT",
        "BNB-USDT",
        "DOGE-USDT",
    ];

    const isCustomSelected = tradingPair === "custom";

    const startBot = () => {
        const spacing = Number(baseSpacing);
        const size = Number(baseOrderSize);
        const lev = Number(leverage);
        const lvls = Number(levels);

        if (!bot) return toast.error("Please select a bot.");
        if (!tradingPair) return toast.error("Please select a trading pair.");
        if (tradingPair === "custom" && !customPair.trim())
            return toast.error("Please enter a custom trading pair.");
        if (!levels || isNaN(lvls) || lvls <= 0)
            return toast.error("Levels must be a positive number.");
        if (!baseSpacing || isNaN(spacing) || spacing <= 0)
            return toast.error("Base spacing must be a positive number.");
        if (!baseOrderSize || isNaN(size) || size <= 0)
            return toast.error("Base order size must be a positive number.");
        if (!leverage || isNaN(lev) || lev <= 0)
            return toast.error("Leverage must be a positive number.");
        if (!marginMode) return toast.error("Please select a margin mode.");

        handleManualReconnect()

        // ✅ Passed all checks
        const payload = {
            command: "start",
            config: {
                bot,
                initialParams: {
                    pair: tradingPair === "custom" ? customPair : tradingPair,
                    numLevels: lvls,
                    baseSpacingPercent: spacing,
                    baseOrderSize: size,
                    leverage: lev,
                    marginMode,
                }
            }
        };

        toast.success("Starting bot...");
        sendMessage(JSON.stringify(payload));
    };

    const stopBot = () => {
        if (!bot)
            return toast.error("Must select bot ID to stop.");

        handleManualReconnect()
        const payload = {
            command: "stop",
            botId: bot
        };

        toast.success("Stopping bot...");
        sendMessage(JSON.stringify(payload));
    }

    return (
        <div className="flex flex-col w-[400px] justify-center items-center gap-4">
            <div className="flex text-2xl justify-center w-full">
                <h1 className="flex">Grid Bot Setting</h1>
            </div>

            <div className="flex flex-col justify-center items-center gap-1">
                {
                    botConnected ?
                        <Alert text="Bot connected" type="success" /> :
                        <>
                            <Alert text="Bot not connected" type="warning" />
                            <Button variant="primary" onClick={handleManualReconnect}>Try Reconnect?</Button>
                        </>
                }
            </div>

            <div className="flex flex-row items-center justify-between w-full">
                <h4 className="flex text-white text-sm font-medium w-full">Select Bot:</h4>
                <select
                    value={bot}
                    onChange={(e) => {
                        setBot(e.target.value);
                        setMarginMode("");
                    }}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                >
                    <option value="">Choose a bot</option>
                    <option value="blofin">Blofin</option>
                    <option value="bitget">BitGet</option>
                </select>
            </div>

            {/* Trading Pair Selection */}
            <div className="flex flex-row items-center justify-between w-full">
                <h4 className="flex text-white text-sm font-medium w-full">Trading Pair:</h4>
                <select
                    value={tradingPair}
                    onChange={(e) => setTradingPair(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                >
                    <option value="">Choose a pair</option>
                    {tradingPairs.map((pair) => (
                        <option key={pair} value={pair}>{pair}</option>
                    ))}
                    <option value="custom">Custom...</option>
                </select>
            </div>
            <div className="flex flex-row items-center justify-between w-full">
                {isCustomSelected && (
                    <div className="flex flex-row items-center justify-between w-full">
                        <h4 className="flex text-white text-sm font-medium w-full">Custom Pair:</h4>
                        <input
                            type="text"
                            value={customPair}
                            onChange={(e) => setCustomPair(e.target.value)}
                            placeholder="e.g., XRP-USDT"
                            className="flex mt-2 w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                        />
                    </div>
                )}
            </div>

            <div className="flex flex-row items-center justify-between w-full">
                <h4 className="flex text-white text-sm font-medium w-full">Levels:</h4>
                <input
                    type="number"
                    value={levels}
                    onChange={(e) => setLevels(e.target.value)}
                    placeholder="e.g., 10"
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                />
            </div>

            <div className="flex flex-row items-center justify-between w-full">
                <h4 className="flex text-white text-sm font-medium w-full">Base spacing %:</h4>
                <input
                    type="number"
                    value={baseSpacing}
                    onChange={(e) => setBaseSpacing(e.target.value)}
                    placeholder="e.g., 0.5"
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                />
            </div>

            <div className="flex flex-row items-center justify-between w-full">
                <h4 className="flex text-white text-sm font-medium w-full">Base order size:</h4>
                <input
                    type="number"
                    value={baseOrderSize}
                    onChange={(e) => setBaseOrderSize(e.target.value)}
                    placeholder="e.g., 100"
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                />
            </div>

            <div className="flex flex-row items-center justify-between w-full">
                <h4 className="flex text-white text-sm font-medium w-full">Leverage:</h4>
                <input
                    type="number"
                    value={leverage}
                    onChange={(e) => setLeverage(e.target.value)}
                    placeholder="e.g., 10"
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                />
            </div>

            <div className="flex flex-row items-center justify-between w-full">
                <h4 className="flex text-white text-sm font-medium w-full">Margin Mode:</h4>
                <select
                    value={marginMode}
                    onChange={(e) => setMarginMode(e.target.value)}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                >
                    <option value="">Choose a margin mode</option>
                    {getMarginModes().map((mode) => (
                        <option key={mode.value} value={mode.value}>
                            {mode.label}
                        </option>
                    ))}
                </select>
            </div>
            <div className="flex flex-row items-center justify-center gap-10">
                <Button onClick={startBot} variant="primary" >Start Bot</Button>
                <Button variant="error" onClick={stopBot}>Stop Bot</Button>
            </div>
        </div>
    );
};

export default GridBotPanel;
