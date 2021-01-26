import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { BenefitsList } from 'src/app/shared/models/benefits.model';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
} from '../../../../shared/constants';
import { BenefitsService } from './benefits.service';

@Component({
	selector: 'hyr-benefits',
	templateUrl: './benefits.component.html',
	styleUrls: ['./benefits.component.scss'],
})
export class BenefitsComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	benefitsList: BenefitsList | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	startWith = '';
	type: string = '';
	constructor(private benefitsService: BenefitsService, private route: Router) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadBenefits();
	}

	loadBenefits(): void {
		this.loading = true;
		this.benefitsService
			.getBenefitsList(
				{
					page: this.pagination.page,
					name: this.searchQuery.name,
					status: this.searchQuery.status,
				},
				this.type,
			)
			.subscribe(
				(res: BenefitsList) => {
					this.loading = false;
					this.benefitsList = res;
					this.setPagination(res.page, res.totalDocs, res.limit);
				},
				() => {
					this.loading = false;
				},
				() => {
					this.loading = false;
				},
			);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = PAGINATION_INITIALS;
		}
	}

	onDelete(id: string): void {
		console.log('delete: ' + id);
	}
	onEdit(id: string): void {
		console.log('edit: ' + id);
	}

	submitSearch({ query, filter }: any): void {
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.pagination.page = 1;
		this.loadBenefits();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadBenefits();
	}
}
