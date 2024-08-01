import { AfterViewInit, Component, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { AuthService } from '../../auth/auth.service';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-user-confirmation',
	templateUrl: './user-confirmation.component.html',
	styleUrls: ['./user-confirmation.component.scss'],
})
export class UserConfirmationComponent implements AfterViewInit {
	form: FormGroup = new FormGroup({});
	isLoading = false;
	@ViewChild('CheckboxLabelTemplate') CheckboxLabelTemplateRef!: TemplateRef<any>;
	acceptDataCollectionCheckbox: DynamicInput = {
		key: 'acceptDataCollection',
		label: '',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: { hideTopLabel: true, labelTemplate: this.CheckboxLabelTemplateRef },
		validations: { exists: true },
	};

	constructor(
		private authService: AuthService,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}
	ngAfterViewInit(): void {
		if (this.acceptDataCollectionCheckbox.config) {
			this.acceptDataCollectionCheckbox.config.labelTemplate = this.CheckboxLabelTemplateRef;
			this.acceptDataCollectionCheckbox = { ...this.acceptDataCollectionCheckbox };
		}
	}

	checkAcceptTermsValue(event: { event: { control: FormControl } }): void {
		if (!event.event.control.value) {
			this.form.controls.acceptDataCollection.patchValue(undefined);
		}
	}

	onSubmit(): void {
		this.isLoading = true;
		this.authService.confirmUser().subscribe(
			() => {
				this.router.navigate([this.currentUserService.getUserDefaultPage()]);
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}
