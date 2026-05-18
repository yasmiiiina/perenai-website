import { useEffect, useState } from "react";

import { healthApi } from "../services/health";

export function useHealthData() {
  const [summary, setSummary] = useState({ latest: null, averages: {}, records_count: 0 });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    try {
      const [summaryData, historyData] = await Promise.all([healthApi.summary(), healthApi.history(90)]);
      setSummary(summaryData);
      setHistory(historyData.reverse());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  return { summary, history, loading, refresh };
}
