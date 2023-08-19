import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES, WILD_SLIDER } from '@shared/constants/inputs';
import { INVIEWS_LEVEL } from '@shared/constants/inviews';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { BigFiveMapper, InviewsTargetedProfileGetModel, calculationResult } from '@shared/models/inviews.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { InviewsService } from '@v2/inviews/services/inviews.service';

@Component({
	selector: 'hyr-inviews-jobs-modal',
	templateUrl: './inviews-jobs-modal.component.html',
	styleUrls: ['./inviews-jobs-modal.component.scss'],
})
export class InviewsJobsModalComponent implements OnInit {
	@Input() apiLink = '';
	@Input() formGroup = new FormGroup({});
	@Input() formInitialValue!: any;
	language = '';
	inviewsId = '';
	jobTitle: DynamicInput = {
		key: 'name',
		label: 'inviews.targeted_profile_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: { exists: true },
	};
	agreeableness: DynamicInput = {
		key: 'agreeableness',
		label: '',
		type: WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	conscientiousness: DynamicInput = {
		key: 'conscientiousness',
		label: '',
		type: WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	extroversion: DynamicInput = {
		key: 'extroversion',
		label: '',
		type: WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	neuroticism: DynamicInput = {
		key: 'neuroticism',
		label: '',
		type: WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	openness: DynamicInput = {
		key: 'openness',
		label: '',
		type: WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	bigFive: BigFiveMapper | undefined;
	calculation!: calculationResult;
	INVIEWS_LEVEL = INVIEWS_LEVEL;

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
	) {
		this.inviewsId = this.activatedRoute.snapshot?.paramMap?.get('id') || '';
	}

	ngOnInit(): void {
		this.language = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.loadWebsiteSettings();
		if (this.inviewsId) {
			this.inviewsService
				.getOneTargetedProfile({ inviewsJobId: this.inviewsId })
				.subscribe((targetProfile: InviewsTargetedProfileGetModel) => {
					this.formGroup.patchValue(targetProfile);
				});
		}
		this.formGroup.patchValue(this.formInitialValue);
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(() => {
			this.loadInviewsBigFiveMapping();
		});
	}

	get values() {
		return this.formGroup.value;
	}

	loadInviewsBigFiveMapping(): void {
		this.inviewsService.getBigFiveMapping().subscribe(data => {
			this.bigFive = data;
			this.calculateCultureFitsOnChange();
		});
	}

	calculateCultureFitsOnChange(): void {
		if (this.bigFive) {
			this.calculation = this.inviewsService.calculateCultureFits(
				this.values.agreeableness,
				this.values.conscientiousness,
				this.values.neuroticism,
				this.values.extroversion,
				this.values.openness,
				this.bigFive,
			);
		}
	}
	cancel(): void {
		this.formGroup.reset();
		this.formGroup.disable();
		this.activeModal.dismiss();
	}
	submit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			const formData = this.formGroup.value;
			const body = {
				name: formData.name,
				agreeableness: +formData.agreeableness,
				conscientiousness: +formData.conscientiousness,
				extroversion: +formData.extroversion,
				neuroticism: +formData.neuroticism,
				openness: +formData.openness,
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
}
