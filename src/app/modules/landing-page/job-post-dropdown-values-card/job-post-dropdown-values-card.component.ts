import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';
import { ListService } from '../../admin/dropdown-values/list/list.service';

@Component({
	selector: 'hyr-job-post-dropdown-values-card',
	templateUrl: './job-post-dropdown-values-card.component.html',
	styleUrls: ['./job-post-dropdown-values-card.component.scss'],
})
export class JobPostDropDownValuesCardComponent implements OnInit {
	@Input() wrapperClasses = '';
	@Input() itemClasses = '';
	@Input() type: DROPDOWN_VALUES = DROPDOWN_VALUES.SECTORS;
	@Input() searchParam = 'sector';
	@Input() limit = '4';
	dataList!: { id: string; name: string; icon: string; count: number }[];
	apiPaths = apiPaths;
	encodeURIComponent = encodeURIComponent;

	constructor(private listService: ListService, private router: Router, private route: ActivatedRoute) {}

	ngOnInit(): void {
		this.getDataList();
	}

	getDataList(): void {
		this.listService.getData({ limit: this.limit, listName: this.type }).subscribe(data => {
			this.dataList = data;
		});
	}

	openJobs(typeId: string): void {
		const searchQuery = { [this.searchParam]: typeId };
		this.router.navigate(['/jobs'], {
			relativeTo: this.route,
			queryParams: {
				...searchQuery,
			},
		});
	}
}
