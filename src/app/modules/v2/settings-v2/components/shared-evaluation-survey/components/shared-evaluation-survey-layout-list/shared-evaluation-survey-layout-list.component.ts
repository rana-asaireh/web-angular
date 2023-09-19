import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { EvaluationFormLayoutGetModel, EvaluationFormLayoutList } from '@shared/models/evaluation-form-layout.model';
import { SurveyLayoutGetModel, SurveyLayoutList } from '@shared/models/survey-layout.model';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-shared-evaluation-survey-layout-list',
	templateUrl: './shared-evaluation-survey-layout-list.component.html',
	styleUrls: ['./shared-evaluation-survey-layout-list.component.scss'],
})
export class SharedEvaluationSurveyLayoutListComponent implements OnChanges {
	@Input() layoutList!: SurveyLayoutList | EvaluationFormLayoutList;
	@Input() canDelete = false;
	@Input() canCreate = false;
	@Input() canUpdate = false;
	@Input() canEdit = false;
	@Input() loaded = false;
	@Input() noResultsFound = false;
	@Input() searchQuery!: any;
	@Output() createButtonClicked = new EventEmitter<any>();
	@Output() pageChanged = new EventEmitter<any>();
	@Output() editClicked = new EventEmitter<any>();
	@Output() deleteClicked = new EventEmitter<any>();
	items?: Iterable<SurveyLayoutGetModel | EvaluationFormLayoutGetModel>;
	isLoading = true;

	// alertType = ALERT_TYPES.SUCCESS;

	constructor(private router: Router, public paginationService: PaginationService) {}
	ngOnChanges(): void {
		this.items = this.layoutList.docs as Iterable<SurveyLayoutGetModel | EvaluationFormLayoutGetModel>;
		this.items = [...this.items];
	}

	reset($event: FormGroup): void {
		$event.reset();
		// this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}
