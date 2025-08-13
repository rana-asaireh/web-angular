import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LANGUAGE } from '@shared/constants/website-settings';
import { ExtraFieldValue } from '@shared/models/extra-field.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-extra-field-values-modal',
	templateUrl: './extra-field-values-modal.component.html',
	styleUrls: ['./extra-field-values-modal.component.scss'],
})
export class ExtraFieldValuesModalComponent implements OnInit {
	@Input() extraFieldValues: ExtraFieldValue[] = [];
	@Input() title!: string;
	modalSchema!: ModalWrapper;
	language = LANGUAGE.EN;
	publicActionId = '';

	constructor(private currentUserService: CurrentUserService, private activatedRoute: ActivatedRoute) {}

	ngOnInit(): void {
		this.publicActionId = this.activatedRoute.snapshot.queryParams?.action;
		this.setLanguage();
		this.initModal();
	}

	setLanguage(): void {
		this.language = (this.currentUserService.getCurrentLanguage() || LANGUAGE.EN)?.toUpperCase();
	}

	initModal(): void {
		this.modalSchema = {
			title: this.title,
			type: 'danger',
			isCloseButtonShown: true,
			isSubmitButtonShown: false,
			withPadding: false,
			isHeaderWithBorder: true,
		};
	}
}
