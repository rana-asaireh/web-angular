import { AfterViewInit, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { combineLatest } from 'rxjs';
import { ThemeService } from '../../../theme.service';

@Component({
	selector: 'hyr-evaluation-form-layout-preview',
	templateUrl: './evaluation-form-layout-preview.component.html',
	styleUrls: ['./evaluation-form-layout-preview.component.scss'],
})
export class EvaluationFormLayoutPreviewComponent implements OnInit, AfterViewInit {
	@Input() categories: any;
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() formValue: any;
	@Input() disableForm = false;
	@Input() totalScore = 0;
	@Input() content = '';
	@ViewChild('wrapper') wrapper!: ElementRef;

	logoFullPath: any;
	contentWithoutEvaluationForm: any[] = [];
	// TODO: styles will be retrieved from BE
	externalStyles = `
		.layout-container { color: red; } 
		.layout-container h5 ,h6 { color: green; } 
		.layout-container .layout-content { display: inline-block; width: 75% }
		.layout-container .layout-logo { display: inline-block; }
	`;

	constructor(
		private themeService: ThemeService,
		private websiteSettingsService: WebsiteSettingsService,
		public modal: NgbActiveModal,
	) {}

	ngAfterViewInit(): void {
		const style = document.createElement('style');
		style.append(this.externalStyles);
		this.wrapper.nativeElement.append(style);
	}

	ngOnInit(): void {
		this.loadData();
	}

	loadData(): void {
		combineLatest([
			this.websiteSettingsService.websiteSettingsObservable$,
			this.themeService.themeObservable$,
		]).subscribe(([settings, theme]) => {
			this.content = this.content.replace(/\$\{company_name\}/g, settings.company_name);
			if (theme && theme.logo) {
				this.logoFullPath = apiPaths.files.getFile.replace('{file_key}', theme.logo);
				this.content = this.content.replace(/\$\{logo\}/g, `<img src="${this.logoFullPath}"/>`);
			}
			this.contentWithoutEvaluationForm = this.content.split('${content}');
		});
	}
}
