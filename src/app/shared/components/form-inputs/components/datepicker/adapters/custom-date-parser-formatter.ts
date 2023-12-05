import { formatDate } from '@angular/common';
import { Injectable } from '@angular/core';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { DEFAULT_DATE_FORMAT } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable()
export class CustomDateParserFormatter {
	constructor(private currentUserService: CurrentUserService) {}

	format(date: NgbDateStruct): string | null {
		if (!date) {
			return null;
		}
		const dateObj = new Date(date.year, date.month - 1, date.day);
		return formatDate(dateObj, DEFAULT_DATE_FORMAT, this.currentUserService?.getCurrentLanguage() || LANGUAGE.EN);
	}
}
