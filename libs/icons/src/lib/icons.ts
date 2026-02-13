import { InjectionToken } from '@angular/core';

import { AngleDown, AngleLeft, AngleRight, AngleUp, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CaretDown, CaretDownRounded } from './icons/arrow';
import { Calendar, CalendarOutline } from './icons/calendar';
import { Close } from './icons/close';
import { CheckCircle, CheckCircleFilled, CheckCircleFilledLarge, CheckMark } from './icons/check';
import { Download } from './icons/download';
import { EditPen } from './icons/edit';
import { EllipsisVertical } from './icons/ellipsis';
import { Filter } from './icons/filter';
import { OrganizationProfile, Profile, ProfileOutline, UsersOutline } from './icons/profile';
import { Link } from './icons/link';
import { FileFilled, FileOutline, Outlook } from './icons/files';
import { Plus } from './icons/plus';
import { Print, Printer } from './icons/print';
import { Search } from './icons/search';
import { UnitedStates } from './icons/flags';
import { Envelope } from './icons/envelope';
import { Logout } from './icons/logout';
import { BuildingOffice, Firm, Office, Organization } from './icons/firm';
import { InfoCircle, InfoOutline } from './icons/info';
import { Smiling } from './icons/smiling';
import { Activity, ActivityBar } from './icons/activity';
import { ListFilled } from './icons/list';
import { ExclamationFilled } from './icons/error';
import { MouseCursorPlus } from './icons/mouse';
import { TrashOutline } from './icons/delete';
import { Sort } from './icons/sort';


export const Icons = new Map([
  ['angle-left', AngleLeft],
  ['angle-right', AngleRight],
  ['angle-up', AngleUp],
  ['angle-down', AngleDown],
  ['arrow-left', ArrowLeft],
  ['arrow-right', ArrowRight],
  ['arrow-up', ArrowUp],
  ['arrow-down', ArrowDown],
  ['activity', Activity],
  ['activity-bar', ActivityBar],
  ['calendar', Calendar],
  ['calendar-outline', CalendarOutline],
  ['close', Close],
  ['check-circle', CheckCircle],
  ['check-circle-filled', CheckCircleFilled],
  ['check-circle-filled-large', CheckCircleFilledLarge],
  ['check', CheckMark],
  ['caret-down-rounded', CaretDownRounded],
  ['caret-down', CaretDown],
  ['download', Download],
  ['edit-pen', EditPen],
  ['envelope', Envelope],
  ['ellipsis-vertical', EllipsisVertical],
  ['exclamation-filled', ExclamationFilled],
  ['file-outline', FileOutline],
  ['filter', Filter],
  ['firm', Firm],
  ['file-filled', FileFilled],
  ['building', BuildingOffice],
  ['office', Office],
  ['organization', Organization],
  ['info-outline', InfoOutline],
  ['info-circle', InfoCircle],
  ['link', Link],
  ['list-filled', ListFilled],
  ['logout', Logout],
  ['mouse-cursor-plus', MouseCursorPlus],
  ['outlook', Outlook],
  ['organization-profile', OrganizationProfile],
  ['print', Print],
  ['printer', Printer],
  ['plus', Plus],
  ['profile', Profile],
  ['profile-outline', ProfileOutline],
  ['search', Search],
  ['smiling', Smiling],
  ['sort', Sort],
  ['trash-outline', TrashOutline],
  ['users-outline', UsersOutline],
  ['united-state', UnitedStates],
]);

export const ICONS = new InjectionToken('ICONS');
