import React, { useState, useEffect, useMemo, useRef } from 'react';
import { jsPDF } from 'jspdf';
import Navbar from './components/Navbar';
import SimulatorControls from './components/SimulatorControls';
import QuickInsights from './components/QuickInsights';
import GoalProgressCard from './components/GoalProgressCard';
import StressTestBar from './components/StressTestBar';
import StatsCards from './components/StatsCards';
import PortfolioChart from './components/PortfolioChart';
import ProjectionTable from './components/ProjectionTable';
import Watchlist from './components/Watchlist';
import MyPortfolio from './components/MyPortfolio';
import { ASSETS, fetchAssetsWithFallback, generateChartData } from './data/mockMarketData';

const USD_RATE = 84;

export default function App() {
  const chartRef = useRef(null);

  const [darkMode, setDarkMode] = useState(false);
  const [currency, setCurrency] = useState('INR');
  const [assets, setAssets] = useState(ASSETS);
  const [isLive, setIsLive] = useState(false);
  const [provenanceMeta, setProvenanceMeta] = useState({
    provenance: 'SIMULATED_FALLBACK',
    asOf: new Date().toISOString(),
    note: 'Not a live NSE/BSE feed',
  });

  const [mode, setMode] = useState('SIP');
  const [selectedAsset, setSelectedAsset] = useState(ASSETS[0]);
  const [amount, setAmount] = useState(10000);
  const [goalAmount, setGoalAmount] = useState(1000000);
  const [rate, setRate] = useState(ASSETS[0].cagr);
  const [years, setYears] = useState(5);

  const [stepUpEnabled, setStepUpEnabled] = useState(false);
  const [stepUpRate, setStepUpRate] = useState(10);
  const [inflationEnabled, setInflationEnabled] = useState(false);
  const [inflationRate, setInflationRate] = useState(6);
  const [compareMode, setCompareMode] = useState(false);
  const [scenario, setScenario] = useState('BASE');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    fetchAssetsWithFallback().then((result) => {
      setAssets(result.assets);
      setIsLive(result.isLive);
      setProvenanceMeta(result.provenanceMeta);
    });
  }, []);

  const formatMoney = (inrValue) => {
    const val = currency === 'INR' ? inrValue : inrValue / USD_RATE;
    const symbol = currency === 'INR' ? '₹' : '$';
    return `${symbol}${Math.round(val).toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US')}`;
  };

  const formatPdfMoney = (inrValue) => {
    const val = currency === 'INR' ? inrValue : inrValue / USD_RATE;
    const prefix = currency === 'INR' ? 'INR ' : 'USD ';
    return `${prefix}${Math.round(val).toLocaleString('en-US')}`;
  };

  const scenarioRate = useMemo(() => {
    if (scenario === 'CRASH') return Math.max(1, rate - 4);
    if (scenario === 'BULL') return rate + 3.5;
    return rate;
  }, [rate, scenario]);

  const effectiveRate = inflationEnabled
    ? Math.max(0.5, scenarioRate - inflationRate)
    : scenarioRate;

  const requiredSip = useMemo(() => {
    const n = years * 12;
    const i = effectiveRate / 100 / 12;
    return goalAmount / (((Math.pow(1 + i, n) - 1) / i) * (1 + i));
  }, [goalAmount, years, effectiveRate]);

  const activeAmount = mode === 'GOAL' ? requiredSip : amount;
  const activeMode = mode === 'GOAL' ? 'SIP' : mode;
  // Goal solver uses flat-rate annuity-due; disable step-up in GOAL mode so projection matches target
  const effectiveStepUp = activeMode === 'SIP' && mode !== 'GOAL' && stepUpEnabled;

  const chartData = useMemo(() => {
    const base = generateChartData({
      mode: activeMode,
      amount: activeAmount,
      rate: scenarioRate,
      years,
      stepUpEnabled: effectiveStepUp,
      stepUpRate,
      inflationEnabled,
      inflationRate,
    });
    if (scenario !== 'CRASH') return base;
    return base.map((pt, idx) =>
      idx === base.length - 1
        ? {
            ...pt,
            value: Math.round(pt.value * 0.8),
            profit: Math.round(pt.value * 0.8 - pt.invested),
          }
        : pt
    );
  }, [
    activeMode,
    activeAmount,
    scenarioRate,
    years,
    effectiveStepUp,
    stepUpRate,
    inflationEnabled,
    inflationRate,
    scenario,
  ]);

  const lastPoint = chartData[chartData.length - 1] || { invested: 0, value: 0, profit: 0 };

  const riskLabel = rate >= 16 ? 'High' : rate >= 11 ? 'Moderate' : 'Low';
  const rawScore =
    50 + (compareMode ? 14 : 0) + (effectiveStepUp ? 10 : 0) + (years >= 5 ? 10 : 0);
  const diversificationScore =
    riskLabel === 'High' ? Math.min(72, rawScore) : Math.min(92, rawScore);

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(17);
    doc.text('FinVest Pro - Portfolio Simulation Report', 14, 18);

    doc.setFontSize(10);
    doc.text(`Asset: ${selectedAsset.name} (${selectedAsset.type})`, 14, 28);
    doc.text(`Provenance: ${provenanceMeta.provenance} | As Of: ${provenanceMeta.asOf}`, 14, 34);
    doc.text(
      `Mode: ${mode} | Scenario: ${scenario} | Horizon: ${years} Years | Rate: ${scenarioRate}%`,
      14,
      41
    );
    doc.text(`Total Invested: ${formatPdfMoney(lastPoint.invested)}`, 14, 50);
    doc.text(`Est. Returns: ${formatPdfMoney(lastPoint.profit)}`, 14, 57);
    doc.text(`Total Value: ${formatPdfMoney(lastPoint.value)}`, 14, 64);

    const svg = chartRef.current?.querySelector('svg');
    if (svg) {
      const serializer = new XMLSerializer();
      const svgStr = serializer.serializeToString(svg);
      const canvas = document.createElement('canvas');
      const rect = svg.getBoundingClientRect();
      canvas.width = Math.max(600, rect.width * 2);
      canvas.height = Math.max(260, rect.height * 2);
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imgData = canvas.toDataURL('image/png');
        doc.addImage(imgData, 'PNG', 14, 72, 182, 66);
        writeTable(doc, 146);
        doc.save('FinVest-Portfolio-Report.pdf');
      };
      img.onerror = () => {
        writeTable(doc, 74);
        doc.save('FinVest-Portfolio-Report.pdf');
      };
      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgStr)));
      return;
    }

    writeTable(doc, 74);
    doc.save('FinVest-Portfolio-Report.pdf');

    function writeTable(pdfDoc, startY) {
      pdfDoc.setFontSize(12);
      pdfDoc.text('Year-by-Year Summary', 14, startY);
      pdfDoc.setFontSize(9);
      let y = startY + 8;
      chartData
        .filter((r) => r.year > 0)
        .slice(0, 15)
        .forEach((r) => {
          pdfDoc.text(
            `Year ${r.year} | Invested: ${formatPdfMoney(r.invested)} | Profit: ${formatPdfMoney(r.profit)} | Value: ${formatPdfMoney(r.value)}`,
            14,
            y
          );
          y += 6;
        });
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors duration-300 overflow-x-hidden">
      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        currency={currency}
        setCurrency={setCurrency}
        provenanceMeta={provenanceMeta}
        onDownloadPDF={handleDownloadPDF}
      />

      <main id="simulator-top" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <StressTestBar
          scenario={scenario}
          setScenario={setScenario}
          diversificationScore={diversificationScore}
          riskLabel={riskLabel}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-6 min-w-0">
            <SimulatorControls
              assets={assets}
              mode={mode}
              setMode={setMode}
              selectedAsset={selectedAsset}
              setSelectedAsset={setSelectedAsset}
              amount={amount}
              setAmount={setAmount}
              rate={rate}
              setRate={setRate}
              years={years}
              setYears={setYears}
              stepUpEnabled={stepUpEnabled}
              setStepUpEnabled={setStepUpEnabled}
              stepUpRate={stepUpRate}
              setStepUpRate={setStepUpRate}
              inflationEnabled={inflationEnabled}
              setInflationEnabled={setInflationEnabled}
              inflationRate={inflationRate}
              setInflationRate={setInflationRate}
              goalAmount={goalAmount}
              setGoalAmount={setGoalAmount}
              requiredSip={requiredSip}
              formatMoney={formatMoney}
            />

            <QuickInsights
              mode={mode}
              rate={scenarioRate}
              inflationEnabled={inflationEnabled}
              inflationRate={inflationRate}
              stepUpEnabled={effectiveStepUp}
              stepUpRate={stepUpRate}
              requiredSip={requiredSip}
              formatMoney={formatMoney}
            />

            <GoalProgressCard
              mode={mode}
              goalAmount={goalAmount}
              totalValue={lastPoint.value}
              years={years}
              requiredSip={requiredSip}
              formatMoney={formatMoney}
            />
          </div>

          <div className="lg:col-span-8 space-y-6 min-w-0">
            <StatsCards
              totalInvested={lastPoint.invested}
              estimatedReturn={lastPoint.profit}
              totalValue={lastPoint.value}
              formatMoney={formatMoney}
              inflationEnabled={inflationEnabled}
              realRate={effectiveRate.toFixed(1)}
              mode={mode}
              goalAmount={goalAmount}
            />

            <PortfolioChart
              chartRef={chartRef}
              data={chartData}
              compareMode={compareMode}
              setCompareMode={setCompareMode}
              formatMoney={formatMoney}
              selectedAssetName={selectedAsset.name}
            />

            <ProjectionTable data={chartData} formatMoney={formatMoney} />

            <MyPortfolio assets={assets} formatMoney={formatMoney} />

            <Watchlist
              assets={assets}
              isLive={isLive}
              onSelectForSip={(asset) => {
                setSelectedAsset(asset);
                setRate(asset.cagr);
                setMode('SIP');
                document.getElementById('simulator-top')?.scrollIntoView({ behavior: 'smooth' });
              }}
              formatMoney={formatMoney}
            />
          </div>
        </div>
      </main>
    </div>
  );
}