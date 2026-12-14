//+------------------------------------------------------------------+
//| LotcueScanner.mq4                                                |
//| Lotcue v1 multi-pair scanner (attach to one chart)               |
//| Strategy: H1 trend via EMA50 + M15 EMA20/50 pullback cross       |
//+------------------------------------------------------------------+
#property strict
#property copyright "Lotcue"
#property version   "1.00"

input string InpApiUrl        = "http://127.0.0.1:3000/api/signals";
input string InpGradeUrl      = "http://127.0.0.1:3000/api/signals/grade";
input string InpSecret        = "change-me-to-a-long-random-string";
input string InpPairs         = "EURUSD,GBPUSD,USDJPY,XAUUSD";
input int    InpScanSeconds   = 60;
input int    InpExpireHours   = 4;
input double InpEntryPadPips  = 2.0;
input double InpSlPips        = 25.0;
input double InpTpPips        = 40.0;

datetime g_lastScan = 0;

string JsonEscape(string s)
{
   string out = s;
   StringReplace(out, "\\", "\\\\");
   StringReplace(out, "\"", "\\\"");
   return out;
}

bool HttpPostJson(string url, string body, string &response)
{
   char data[];
   char result[];
   string headers = "Content-Type: application/json\r\nX-Lotcue-Secret: " + InpSecret + "\r\n";
   StringToCharArray(body, data, 0, WHOLE_ARRAY, CP_UTF8);
   ArrayResize(data, ArraySize(data) - 1);

   int code = WebRequest("POST", url, headers, 5000, data, result, headers);
   response = CharArrayToString(result, 0, WHOLE_ARRAY, CP_UTF8);
   if(code == -1)
   {
      Print("Lotcue WebRequest failed. Add URL in Tools → Options → Expert Advisors.");
      return false;
   }
   return (code >= 200 && code < 300);
}

double PipSize(string symbol)
{
   double point = MarketInfo(symbol, MODE_POINT);
   int digits = (int)MarketInfo(symbol, MODE_DIGITS);
   if(digits == 3 || digits == 5) return point * 10.0;
   return point;
}

bool IsUptrendH1(string symbol)
{
   double ema = iMA(symbol, PERIOD_H1, 50, 0, MODE_EMA, PRICE_CLOSE, 1);
   double close = iClose(symbol, PERIOD_H1, 1);
   return close > ema;
}

bool IsDowntrendH1(string symbol)
{
   double ema = iMA(symbol, PERIOD_H1, 50, 0, MODE_EMA, PRICE_CLOSE, 1);
   double close = iClose(symbol, PERIOD_H1, 1);
   return close < ema;
}

bool BullishCrossM15(string symbol)
{
   double fast1 = iMA(symbol, PERIOD_M15, 20, 0, MODE_EMA, PRICE_CLOSE, 1);
   double slow1 = iMA(symbol, PERIOD_M15, 50, 0, MODE_EMA, PRICE_CLOSE, 1);
   double fast2 = iMA(symbol, PERIOD_M15, 20, 0, MODE_EMA, PRICE_CLOSE, 2);
   double slow2 = iMA(symbol, PERIOD_M15, 50, 0, MODE_EMA, PRICE_CLOSE, 2);
   return (fast2 <= slow2 && fast1 > slow1);
}

bool BearishCrossM15(string symbol)
{
   double fast1 = iMA(symbol, PERIOD_M15, 20, 0, MODE_EMA, PRICE_CLOSE, 1);
   double slow1 = iMA(symbol, PERIOD_M15, 50, 0, MODE_EMA, PRICE_CLOSE, 1);
   double fast2 = iMA(symbol, PERIOD_M15, 20, 0, MODE_EMA, PRICE_CLOSE, 2);
   double slow2 = iMA(symbol, PERIOD_M15, 50, 0, MODE_EMA, PRICE_CLOSE, 2);
   return (fast2 >= slow2 && fast1 < slow1);
}

void PostSignal(string symbol, string direction, string reason)
{
   double bid = MarketInfo(symbol, MODE_BID);
   double ask = MarketInfo(symbol, MODE_ASK);
   double pip = PipSize(symbol);
   double pad = InpEntryPadPips * pip;
   double slDist = InpSlPips * pip;
   double tpDist = InpTpPips * pip;

   double entryLow, entryHigh, sl, tp;
   if(direction == "buy")
   {
      entryLow = ask;
      entryHigh = ask + pad;
      sl = ask - slDist;
      tp = ask + tpDist;
   }
   else
   {
      entryLow = bid - pad;
      entryHigh = bid;
      sl = bid + slDist;
      tp = bid - tpDist;
   }

   string body = "{";
   body += "\"symbol\":\"" + JsonEscape(symbol) + "\",";
   body += "\"timeframe\":\"M15\",";
   body += "\"direction\":\"" + direction + "\",";
   body += "\"entry_low\":" + DoubleToString(entryLow, (int)MarketInfo(symbol, MODE_DIGITS)) + ",";
   body += "\"entry_high\":" + DoubleToString(entryHigh, (int)MarketInfo(symbol, MODE_DIGITS)) + ",";
   body += "\"stop_loss\":" + DoubleToString(sl, (int)MarketInfo(symbol, MODE_DIGITS)) + ",";
   body += "\"take_profit\":" + DoubleToString(tp, (int)MarketInfo(symbol, MODE_DIGITS)) + ",";
   body += "\"reason\":\"" + JsonEscape(reason) + "\",";
   body += "\"strategy\":\"ema_pullback_v1\"";
   body += "}";

   string response;
   if(HttpPostJson(InpApiUrl, body, response))
      Print("Lotcue signal posted: ", symbol, " ", direction);
   else
      Print("Lotcue signal failed: ", response);
}

void PostGrades()
{
   string body = "{\"prices\":{";
   string pairs[];
   int n = StringSplit(InpPairs, ',', pairs);
   for(int i=0; i<n; i++)
   {
      string symbol = pairs[i];
      StringTrimLeft(symbol);
      StringTrimRight(symbol);
      if(symbol == "") continue;
      double mid = (MarketInfo(symbol, MODE_BID) + MarketInfo(symbol, MODE_ASK)) * 0.5;
      if(i > 0) body += ",";
      body += "\"" + JsonEscape(symbol) + "\":" + DoubleToString(mid, (int)MarketInfo(symbol, MODE_DIGITS));
   }
   body += "}}";

   string response;
   HttpPostJson(InpGradeUrl, body, response);
}

void ScanPairs()
{
   string pairs[];
   int n = StringSplit(InpPairs, ',', pairs);
   for(int i=0; i<n; i++)
   {
      string symbol = pairs[i];
      StringTrimLeft(symbol);
      StringTrimRight(symbol);
      if(symbol == "") continue;

      if(IsUptrendH1(symbol) && BullishCrossM15(symbol))
         PostSignal(symbol, "buy", "H1 above EMA50 + M15 EMA20 crossed above EMA50");

      if(IsDowntrendH1(symbol) && BearishCrossM15(symbol))
         PostSignal(symbol, "sell", "H1 below EMA50 + M15 EMA20 crossed below EMA50");
   }
}

int OnInit()
{
   EventSetTimer(InpScanSeconds);
   Print("LotcueScanner started. Allow WebRequest URL in MT4 options.");
   return INIT_SUCCEEDED;
}

void OnDeinit(const int reason)
{
   EventKillTimer();
}

void OnTimer()
{
   ScanPairs();
   PostGrades();
}

void OnTick()
{
   // Timer-driven; no per-tick spam.
}
