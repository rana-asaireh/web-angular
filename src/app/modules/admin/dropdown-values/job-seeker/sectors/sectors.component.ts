import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { FilterOptions, Sector, SectorsList } from '../../../../../shared/models/dropdown-values.model';
import { SectorsService } from './sectors.service';
import { PAGINATION_INITIALS } from '../../../../../shared/constants';

@Component({
	selector: 'hyr-sectors',
	templateUrl: './sectors.component.html',
	styleUrls: ['./sectors.component.scss'],
})
export class SectorsComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	sectorsList: SectorsList | null = null;
	searchQuery: any = {
		name: '',
	};
	constructor(private sectorsService: SectorsService) {}

	ngOnInit(): void {
		this.loading = true;
		this.sectorsService.getSectorsList({ page: 1 }).subscribe(
			(res: SectorsList) => {
				this.loading = false;
				this.sectorsList = res;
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

	submitSearch({ query }: any): void {
		this.loading = true;
		this.searchQuery.name = query;
		this.sectorsService.getSectorsList({ name: query }).subscribe((res: SectorsList) => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.sectorsList = res;
			this.loading = true;
		});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.sectorsService
			.getSectorsList({ page: event, name: this.searchQuery.name })
			.subscribe((res: SectorsList) => {
				this.sectorsList = res;
				this.loading = false;
			});
	}
}
