import { Component, OnInit } from '@angular/core';
import { MultiEmployerService } from '../service/multi-employer..service';
import { EmployerList } from '@shared/models/employer.model';
import { EMPLOYER_ACTIONS } from '@shared/constants/employer';
import { ElasticResponse } from '@shared/models/elastic.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FormGroup } from '@angular/forms';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { employerCompanySchema } from '@v2/search/schemas/employer-company-schema';

@Component({
	selector: 'hyr-multi-employer-company',
	templateUrl: './multi-employer-company.component.html',
	styleUrls: ['./multi-employer-company.component.scss'],
})
export class MultiEmployerCompanyComponent implements OnInit {
	data: EmployerList | undefined;
	EMPLOYER_ACTIONS = EMPLOYER_ACTIONS;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	employerCompanySchema = employerCompanySchema;
	websiteSettings!: WebsiteSettings;

	constructor(
		private multiEmployerService: MultiEmployerService,
		private websiteSettingsService: WebsiteSettingsService,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.getEmployersList();
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}
	getEmployersList(): void {
		this.multiEmployerService.getEmployersList().subscribe((data: EmployerList) => {
			this.data = data;
		});
	}

	takeAction({ employerId, action }: { employerId: string; action: string }): void {
		this.multiEmployerService.employerAction({ employerId, action }).subscribe(() => {
			this.getEmployersList();
		});
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.getEmployersList();
		}
	}
}
