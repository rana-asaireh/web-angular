import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicants } from '@shared/models/applicant';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ActivatedRoute } from '@angular/router';
import { ElasticResponse } from '@shared/models/elastic.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { sharedApplicantsSchema } from '@v2/search/schemas/shared-applicants-schema';

@Component({
	selector: 'hyr-shared-applicants-v2',
	templateUrl: './shared-applicants-v2.component.html',
	styleUrls: ['./shared-applicants-v2.component.scss'],
})
export class SharedApplicantsV2Component implements OnInit {
	applicantsList!: Applicants;
	formGroup: FormGroup = new FormGroup({});
	defaultCurrency = '';
	filters: Filters | null = null;
	searchQuery: { page?: number; shared_with_officers?: boolean } = {};
	urlParams: any = {};
	actions = ['show_profile', 'show_job_details'];
	searchData!: ElasticResponse;
	withDynamicFilter = true;
	sharedApplicantsSchema = sharedApplicantsSchema;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private websiteSettingsService: WebsiteSettingsService,
		public modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private activatedRoute: ActivatedRoute,
		public dynamicFilterService: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.activatedRoute.queryParams.subscribe(_ => {
			this.getApplicantsList();
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.defaultCurrency = settings.default_currency;
		});
	}

	getApplicantsList(page: number = 1, params: { lang: string } = { lang: LANGUAGE.EN }): void {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			params.lang = this.currentUserService.getCurrentLanguage();
		}

		this.searchQuery = {
			page: page || 1,
			shared_with_officers: true,
			...params,
		};

		this.talentAcquisitionService.getApplicantsList({ ...this.searchQuery }).subscribe((data: any) => {
			this.searchData = data;
			this.dynamicFilterService.allAggregations = data?.all_aggregations;
			this.applicantsList = this.dynamicFilterService.formatElasticHits(data.hits);
			this.dynamicFilterService.setPagination(
				this.applicantsList.page,
				data?.hits?.total?.value,
				this.applicantsList.limit,
			);
		});
	}

	changePage(page: number): void {
		this.dynamicFilterService.changePage(page);
		this.getApplicantsList(page, this.urlParams);
	}

	reset(event: FormGroup): void {
		this.dynamicFilterService.resetFilters(event);
	}
}
