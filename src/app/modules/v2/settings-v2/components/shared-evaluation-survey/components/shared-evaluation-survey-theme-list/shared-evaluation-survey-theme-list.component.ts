import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { EvaluationFormLayoutGetModel } from '@shared/models/evaluation-form-layout.model';
import { EvaluationFormThemeList } from '@shared/models/evaluation-form-theme.model';
import { SurveyLayoutGetModel } from '@shared/models/survey-layout.model';
import { SurveyThemeList } from '@shared/models/survey-theme.model';

@Component({
	selector: 'hyr-shared-evaluation-survey-theme-list',
	templateUrl: './shared-evaluation-survey-theme-list.component.html',
	styleUrls: ['./shared-evaluation-survey-theme-list.component.scss'],
})
export class SharedEvaluationSurveyThemeListComponent {
	@Input() themeList!: SurveyThemeList | EvaluationFormThemeList;
	@Input() canDelete = false;
	@Input() canCreate = false;
	@Input() canUpdate = false;
	@Input() canEdit = false;
	@Input() loaded = false;
	@Input() noResultsFound = false;
	@Input() searchQuery!: any;
	@Output() createButtonClicked = new EventEmitter<any>();
	@Output() pageChanged = new EventEmitter<any>();
	@Output() assignActiveClicked = new EventEmitter<any>();
	@Output() previewThemeClicked = new EventEmitter<any>();
	items?: Iterable<SurveyLayoutGetModel | EvaluationFormLayoutGetModel>;
	isLoading = true;

	constructor(private router: Router, public paginationService: PaginationService) {}

	reset($event: FormGroup): void {
		$event.reset();
		this.router.navigate([], { queryParams: {} });
	}
}
