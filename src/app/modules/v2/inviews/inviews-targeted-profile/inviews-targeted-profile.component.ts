import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { CULTURE_FITS, INVIEWS_LEVEL, PROFESSIONALS_INVIEWS_TYPE } from '@shared/constants/inviews';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import {
	InviewsTargetedProfileGetModel,
	InviewsTargetedProfileItems,
	InviewsType,
	PostDescription,
} from '@shared/models/inviews.model';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { InviewsService } from '@v2/inviews/services/inviews.service';

@Component({
	selector: 'hyr-inviews-targeted-profile',
	templateUrl: './inviews-targeted-profile.component.html',
	styleUrls: ['./inviews-targeted-profile.component.scss'],
})
export class InviewsTargetedProfileComponent implements OnInit {
	formGroup = new FormGroup({});
	inviewsId = '';
	keyReference = 0;
	jobTitle: DynamicInput = {
		key: 'name',
		label: 'inviews.targeted_profile_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: { exists: true },
	};
	PROFESSIONAL_INVIEWS_TYPE = PROFESSIONALS_INVIEWS_TYPE;
	inviewsType: DynamicInput = {
		key: 'target_profile_type',
		label: 'inviews.inviews_type',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: { exists: true },
		options: [],
	};

	CULTURE_FITS = CULTURE_FITS;
	calculation!: { [key: string]: string | INVIEWS_LEVEL };
	INVIEWS_LEVEL = INVIEWS_LEVEL;
	inviewsLoaded = false;
	inviewsTypes: InviewsType[] = [];
	currentLanguage = '';
	postDescriptions: PostDescription[] = [];
	selectedInviewsType!: InviewsType;

	constructor(
		public translateService: TranslateService,
		public activeModal: NgbActiveModal,
		public inviewsService: InviewsService,
		public currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
		public activatedRoute: ActivatedRoute,
		private toastService: ToastService,
		private translationService: TranslateService,
		private router: Router,
		private getFieldTranslation: getFieldTranslationPipe,
	) {
		this.inviewsId = this.activatedRoute.snapshot?.paramMap?.get('id') || '';
	}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage();
		this.loadInviewsTypes();
		this.loadInviewsData();
	}

	loadInviewsData(): void {
		if (this.inviewsId) {
			this.inviewsService
				.getOneTargetedProfile({ inviewsJobId: this.inviewsId })
				.subscribe((targetProfile: InviewsTargetedProfileGetModel) => {
					this.formGroup.patchValue(targetProfile, { emitEvent: true });
					this.loadDataFromSelectedInviewsType({ selectedInviewsTypeId: targetProfile._id });
				});
		}
	}

	loadDataFromSelectedInviewsType({ selectedInviewsTypeId }: { selectedInviewsTypeId: string }): void {
		this.selectedInviewsType = this.inviewsTypes.find(
			inviewsType => inviewsType._id === selectedInviewsTypeId,
		) as InviewsType;

		this.inviewsService
			.getDescriptionFromInviewsType({ type: this.selectedInviewsType.key, language: this.currentLanguage })
			.subscribe(postDescriptions => {
				this.postDescriptions = postDescriptions;
				setTimeout(() => {
					this.calculateCultureFitsOnChange();
				});
			});
	}

	loadInviewsTypes(): void {
		this.inviewsService.getInviewsTypes().subscribe(data => {
			this.inviewsTypes = data.docs;
			this.inviewsType.options = this.inviewsTypes.map(doc => {
				return { _id: doc._id, option: this.getFieldTranslation.transform(doc) };
			});
			this.keyReference = Math.random();
			if (!this.inviewsId) {
				this.initializeInviewsProfileType();
			}
		});
	}

	initializeInviewsProfileType(): void {
		this.selectedInviewsType = this.inviewsTypes.find(
			inviewsType => inviewsType.key === PROFESSIONALS_INVIEWS_TYPE,
		) as InviewsType;
		const professionalTypeId = this.selectedInviewsType._id;

		this.formGroup.patchValue({ type: professionalTypeId });
		this.loadDataFromSelectedInviewsType({ selectedInviewsTypeId: professionalTypeId as string });
	}

	get values() {
		return this.formGroup.value;
	}

	calculateCultureFitsOnChange(): void {
		if (this.postDescriptions) {
			if (this.selectedInviewsType.key === PROFESSIONALS_INVIEWS_TYPE) {
				const { agreeableness, conscientiousness, neuroticism, extroversion, openness } = this.values;
				this.calculation = this.inviewsService.calculateCultureFits({
					agreeableness,
					conscientiousness,
					neuroticism,
					extroversion,
					openness,
					postDescriptions: this.postDescriptions,
				});
			} else {
				this.calculation = this.inviewsService.getInviewsLevels({
					values: this.fillInviewsValues(),
					postDescriptions: this.postDescriptions,
				});
			}
		}
	}

	fillInviewsValues(): { [key: string]: number } {
		const inviewsValuesObject: { [key: string]: number } = {};
		this.postDescriptions.forEach(postDescription => {
			inviewsValuesObject[postDescription.key] = this.values[postDescription.key];
		});
		return inviewsValuesObject;
	}

	fillInviewsValuesForSubmittion(): InviewsTargetedProfileItems {
		const inviewsValues: InviewsTargetedProfileItems = {};
		this.postDescriptions.forEach(postDescription => {
			inviewsValues[postDescription.key] = {
				value: this.values[postDescription.key],
				weight: this.values?.[postDescription.key + 'Weight'],
			};
		});
		return inviewsValues;
	}

	submit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			const formData = this.formGroup.value;
			const body = {
				name: formData.name,
				items: this.fillInviewsValuesForSubmittion(),
				target_profile_type: this.selectedInviewsType.key,
			};
			this.inviewsId
				? this.inviewsService.updateTargetedProfile({ id: this.inviewsId, body }).subscribe(() => {
						this.toastService.show(
							this.translationService.instant('inviews.targeted_profile_updated_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.router.navigate(['/admin/inviews']);
				  })
				: this.inviewsService.createTargetedProfile({ body }).subscribe(() => {
						this.toastService.show(
							this.translationService.instant('inviews.targeted_profile_created_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.router.navigate(['/admin/inviews']);
				  });
		}
	}

	goBack(): void {
		this.router.navigate(['/admin/inviews']);
	}
}
