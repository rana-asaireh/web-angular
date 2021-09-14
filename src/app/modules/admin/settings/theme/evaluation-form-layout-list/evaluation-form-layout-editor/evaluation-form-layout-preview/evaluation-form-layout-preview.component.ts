import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { ThemeService } from '../../../theme.service';

@Component({
	selector: 'hyr-evaluation-form-layout-preview',
	templateUrl: './evaluation-form-layout-preview.component.html',
	styleUrls: ['./evaluation-form-layout-preview.component.scss'],
})
export class EvaluationFormLayoutPreviewComponent implements OnInit {
	content = '';
	logoFullPath: any;

	constructor(private themeService: ThemeService) {}

	ngOnInit(): void {
		this.themeService.themeObservable$.subscribe(theme => {
			if (theme && theme.logo) {
				this.logoFullPath = apiPaths.files.getFile.replace('{file_key}', theme.logo);
				this.content = this.content
					.replace(/\$\{logo\}/g, `<img src="${this.logoFullPath}"/>`)
					.replace(/\$\{company_name\}/g, 'company')
					.replace(/\$\{content\}/g, 'content');
			}
		});
	}
}
