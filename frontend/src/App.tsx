import React, { useState } from 'react'
import { isConnected as isFreighterInstalled, requestAccess } from '@stellar/freighter-api'

function App() {
  const [address, setAddress] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  const [isPending, setIsPending] = useState(false)
  
  const connectWallet = async () => {
    setIsPending(true)
    try {
      // Phase 3: Detect Freighter in browser
      const installed = await isFreighterInstalled()
      if (!installed) {
        alert("Please install Freighter wallet")
        setIsPending(false)
        return
      }

      // Phase 4: Connect user wallet & Phase 5: Get public key
      const access = await requestAccess() as any
      
      // Handle the access response based on the tutorial
      if (access && access.error) {
        console.error("Freighter Connection Error:", access.error)
      } else {
        // Fallback for older extension versions that return string directly
        const userAddress = typeof access === 'string' ? access : access.address
        
        if (userAddress) {
          console.log("Connected:", userAddress)
          setAddress(userAddress)
          setIsConnected(true)
        }
      }
    } catch (error) {
      console.error("Wallet connection failed:", error)
    } finally {
      setIsPending(false)
    }
  }

  const disconnect = () => {
    setAddress('')
    setIsConnected(false)
  }

  // Mocking values since we removed EVM smart contract logic
  const supplied = '0.00'
  const borrowed = '0.00'
  const healthFactor = '0.00'
  const displayBalance = isConnected ? '10.0000' : '0.0000'

  const [depositAmount, setDepositAmount] = useState('')
  const [borrowAmount, setBorrowAmount] = useState('')

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0C10] via-[#1F2833] to-[#0B0C10] text-gray-200 font-sans selection:bg-cyan-500 selection:text-white relative overflow-hidden">
      {/* Background ambient light */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-600 blur-[150px] opacity-20 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600 blur-[150px] opacity-20 pointer-events-none"></div>

      {/* Header */}
      <header className="flex justify-between items-center p-6 lg:px-12 backdrop-blur-md bg-white/5 border-b border-white/10 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-indigo-400 tracking-tight">NexusLend</h1>
        </div>
        
        {isConnected ? (
          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col text-right">
              <span className="text-sm font-medium text-gray-300">{displayBalance} XLM</span>
              <span className="text-xs text-gray-500">{address?.slice(0, 6)}...{address?.slice(-4)}</span>
            </div>
            <button 
              onClick={disconnect}
              className="px-5 py-2.5 rounded-full text-sm font-semibold bg-white/5 hover:bg-white/10 border border-white/10 transition-all duration-300 hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] active:scale-95"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <button 
            onClick={connectWallet}
            className="px-6 py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white transition-all duration-300 shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 active:scale-95"
          >
            Connect Wallet
          </button>
        )}
      </header>

      {/* Main Dashboard */}
      <main className="max-w-5xl mx-auto p-6 mt-12 relative z-10">
        {!isConnected ? (
          <div className="text-center py-32 flex flex-col items-center">
            <h2 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-br from-white via-gray-200 to-gray-500">Unlock Liquidity,<br />Keep Your Crypto</h2>
            <p className="text-lg text-gray-400 max-w-2xl mb-10 leading-relaxed">Deposit your favorite crypto assets as collateral and instantly borrow stablecoins with the most competitive interest rates in DeFi.</p>
            
            <button 
              onClick={connectWallet}
              disabled={isPending}
              className="group relative px-8 py-4 rounded-full text-lg font-bold bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white transition-all duration-300 shadow-[0_0_30px_rgba(6,182,212,0.3)] hover:shadow-[0_0_40px_rgba(6,182,212,0.5)] active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3 min-w-[240px]"
            >
              {isPending ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Connecting...
                </>
              ) : (
                <>
                  Get Started Now
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                </>
              )}
            </button>

            {/* Microcopy below CTA */}
            <div className="flex flex-wrap justify-center gap-6 mt-6 text-sm text-gray-500 font-medium">
              <span className="flex items-center gap-1.5"><svg className="w-4 h-4 text-cyan-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg> Apply in 2 minutes</span>
              <span className="flex items-center gap-1.5"><svg className="w-4 h-4 text-cyan-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg> No paperwork</span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Collateral Panel */}
            <div className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-2xl relative group overflow-hidden transition-all duration-500 hover:border-cyan-500/30">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-transparent opacity-50 group-hover:opacity-100 transition-opacity"></div>
              <h3 className="text-xl font-semibold mb-2 text-white">Deposit Collateral</h3>
              <p className="text-sm text-gray-400 mb-8">Supply XLM to increase your borrowing capacity.</p>
              
              <div className="bg-black/20 rounded-2xl p-4 border border-white/5 flex items-center justify-between mb-6 focus-within:border-cyan-500/50 transition-colors">
                <input 
                  type="number" 
                  placeholder="0.0" 
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="bg-transparent text-3xl font-light text-white outline-none w-full placeholder-gray-600"
                />
                <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg">
                  <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-[10px] font-bold">XLM</div>
                  <span className="font-medium text-sm">XLM</span>
                </div>
              </div>
              
              <div className="flex justify-between text-sm text-gray-400 mb-6 px-1">
                <span>Wallet Balance: <span className="text-white">{displayBalance} XLM</span></span>
                <button className="text-cyan-400 hover:text-cyan-300 transition-colors">Max</button>
              </div>

              <button className="w-full py-4 rounded-xl text-md font-bold bg-white/10 hover:bg-white/15 border border-white/10 hover:border-cyan-500/50 text-white transition-all duration-300 active:scale-[0.98]">
                Supply XLM
              </button>
            </div>

            {/* Borrow Panel */}
            <div className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-2xl relative group overflow-hidden transition-all duration-500 hover:border-indigo-500/30">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-transparent opacity-50 group-hover:opacity-100 transition-opacity"></div>
              <h3 className="text-xl font-semibold mb-2 text-white">Borrow Assets</h3>
              <p className="text-sm text-gray-400 mb-8">Borrow USDC against your supplied collateral.</p>
              
              <div className="bg-black/20 rounded-2xl p-4 border border-white/5 flex items-center justify-between mb-6 focus-within:border-indigo-500/50 transition-colors">
                <input 
                  type="number" 
                  placeholder="0.0" 
                  value={borrowAmount}
                  onChange={(e) => setBorrowAmount(e.target.value)}
                  className="bg-transparent text-3xl font-light text-white outline-none w-full placeholder-gray-600"
                />
                <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg">
                  <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-[10px] font-bold text-white">$</div>
                  <span className="font-medium text-sm">USDC</span>
                </div>
              </div>
              
              <div className="flex justify-between text-sm text-gray-400 mb-6 px-1">
                <span>Borrow Limit: <span className="text-white">Up to 75% LTV</span></span>
                <span className="text-gray-500">Health: <span className="text-green-400">{healthFactor}</span></span>
              </div>

              <button className="w-full py-4 rounded-xl text-md font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white transition-all duration-300 shadow-lg shadow-indigo-500/20 active:scale-[0.98]">
                Borrow USDC
              </button>
            </div>

            {/* Stats Overview */}
            <div className="md:col-span-2 mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                {label: 'Total Supplied', val: `${supplied} XLM`}, 
                {label: 'Total Borrowed', val: `$${borrowed}`}, 
                {label: 'Net APY', val: '4.2%'}, 
                {label: 'Health Factor', val: healthFactor}
              ].map((stat, i) => (
                <div key={i} className="bg-white/5 border border-white/5 rounded-2xl p-5 flex flex-col justify-center items-center text-center">
                  <span className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">{stat.label}</span>
                  <span className="text-2xl font-bold text-white">{stat.val}</span>
                </div>
              ))}
            </div>

          </div>
        )}
      </main>
    </div>
  )
}

export default App
