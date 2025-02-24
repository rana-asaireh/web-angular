import { Component, OnInit, Input, OnChanges } from '@angular/core';
import { ActivatedRoute, Params } from '@angular/router';
import { ElasticResponse } from '@shared/models/elastic.model';
import { SelectedFilterTag, SchemaFilterTag } from '@shared/models/tag.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { candidateSearchSchema } from '@v2/search/schemas/candidate-search-schema';

@Component({
	selector: 'hyr-search-tags-v2',
	templateUrl: './search-tags-v2.component.html',
	styleUrls: ['./search-tags-v2.component.scss'],
})
export class SearchTagsV2Component implements OnChanges, OnInit {
	@Input() searchData!: ElasticResponse;
	selectedTags!: SelectedFilterTag[];
	candidateSearchSchema = [...candidateSearchSchema];
	schemaFilterTag: SchemaFilterTag = {};
	params: Params = {};

	constructor(public filtersV2Service: FiltersV2Service, public route: ActivatedRoute) {}

	ngOnInit(): void {
		this.generateSchemaFilterTag();
	}
	generateSchemaFilterTag(): void {
		this.schemaFilterTag = this.filtersV2Service.generateSchemaFilterTag({
			schemaCandidateSearch: this.candidateSearchSchema,
		});
		this.filtersV2Service.generateSelectedTags({
			params: this.params,
			searchData: this.searchData,
			schemaFilterTag: this.schemaFilterTag,
		});
		console.log(this.schemaFilterTag);
		this.selectedTags = this.filtersV2Service.generatedSelectedFilterTags;
	}

	ngOnChanges(): void {
		this.route.queryParams.subscribe(params => {
			if (params && this.searchData) {
				this.params = params;
				this.filtersV2Service.generateSelectedTags({
					params,
					searchData: this.searchData,
					schemaFilterTag: this.schemaFilterTag,
				});
			}
			this.selectedTags = this.filtersV2Service.generatedSelectedFilterTags;
		});
	}

	onCancel(tag: { key: string; id: string }): void {
		this.filtersV2Service.cancelSelectedFilterTags(tag);
	}
}
