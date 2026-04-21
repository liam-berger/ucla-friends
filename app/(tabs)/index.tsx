import React, { useCallback, useState } from 'react';
import { EventCategory } from '../../types/enums';
import { useEvents } from '../../hooks/useEvents';
import { FilterBar } from '../../components/events/FilterBar';
import { SearchBar } from '../../components/events/SearchBar';
import { EventList } from '../../components/events/EventList';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';

export default function FeedScreen() {
  const [category, setCategory] = useState<EventCategory | null>(null);
  const [query, setQuery] = useState('');

  const { events, joinedIds, isLoading } = useEvents({ category, query });

  const handleSearch = useCallback((q: string) => setQuery(q), []);
  const handleFilter = useCallback((cat: EventCategory | null) => setCategory(cat), []);

  return (
    <ScreenWrapper>
      <EventList
        events={events}
        joinedIds={joinedIds}
        isLoading={isLoading}
        header={
          <>
            <SearchBar onSearch={handleSearch} />
            <FilterBar selected={category} onSelect={handleFilter} />
          </>
        }
      />
    </ScreenWrapper>
  );
}
