import { Pagination } from './models/pagination.model';
import { SearchCountryField, TooltipLabel, CountryISO, PhoneNumberFormat } from 'ngx-intl-tel-input';

// constants example
export const USER_STATUS = {
	ACTIVE: 'ACTIVE',
	DISABLED: 'DISABLED',
};

export const ADMIN_ROLES = {
	ADMINS_LIST: 'admins_list',
	ADMINS_UPDATE: 'admins_update',
	ADMINS_CREATE: 'admins_create',
};

export const PAGINATION_INITIALS = {
	page: 1,
	pageSize: 4,
	collectionSize: 1,
	maxSize: 100,
};

export const PHONE_INPUT_INITIALS = {
	separateDialCode: true,
	TooltipLabel: TooltipLabel,
	CountryISO: CountryISO,
	PhoneNumberFormat: PhoneNumberFormat,
	preferredCountries: [CountryISO.UnitedArabEmirates, CountryISO.UnitedKingdom],
	searchCountryField: [SearchCountryField.Iso2, SearchCountryField.Name],
	selectFirstCountry: false,
	numberFormat: PhoneNumberFormat.International,
	phoneValidation: true,
	tooltipField: TooltipLabel.Name,
	selectedCountryISO: CountryISO.SaudiArabia,
	enableAutoCountrySelect: true,
	enablePlaceholder: true,
	searchCountryFlag: true,
}