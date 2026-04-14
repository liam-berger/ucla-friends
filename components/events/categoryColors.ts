import { EventCategory } from '../../types/enums';

export const CATEGORY_COLORS: Record<EventCategory, string> = {
  [EventCategory.Social]: '#8e44ad',
  [EventCategory.Study]: '#2774AE',
  [EventCategory.Food]: '#e67e22',
  [EventCategory.Sports]: '#27ae60',
  [EventCategory.Culture]: '#c0392b',
  [EventCategory.Workshop]: '#16a085',
  [EventCategory.Other]: '#7f8c8d',
};
