import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-languages',
	templateUrl: './languages.component.html',
	styleUrls: ['./languages.component.scss'],
})
export class LanguagesComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.languages;
	constructor() {}
	ngOnInit(): void {}
}
