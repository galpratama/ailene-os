"use client";

import { useEffect, useState } from "react";

export function useLmsSubmissionFilters() {
  const [keyword, setKeyword] = useState("");
  const [search, setSearch] = useState("");
  const [groupId, setGroupId] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(keyword.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [keyword]);
  return {
    keyword, search, groupId, page, setPage,
    onKeywordChange: (value: string) => { setKeyword(value); setPage(1); },
    onGroupChange: (value: string) => { setGroupId(value); setPage(1); },
  };
}
