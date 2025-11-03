import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { AlertTemplate } from '@shared/models/templates';
import { LogoTheme } from '@shared/models/web-site-settings.model';
import { apiPaths } from '@shared/api-paths';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser'; // Import DomSanitizer and SafeHtml

@Component({
	selector: 'hyr-email-template-preview',
	templateUrl: './email-template-preview.component.html',
	styleUrls: ['./email-template-preview.component.scss'],
})
export class EmailTemplatePreviewComponent implements OnInit {
	@Output() exitPreviewClicked = new EventEmitter<any>();
	@Input() selectedLanguage!: string;
	@Input() logo!: LogoTheme;
	@Input() layout?: AlertTemplate;
	@Input() company_name = '';
	@Input() emailTemplateItemDetails: AlertTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		email_variables: [],
		translations: {},
	};
	logoUrl = '';
	sanitizedContent: SafeHtml = '';

	constructor(private sanitizer: DomSanitizer) {}
	ngOnInit(): void {
		this.updateContent();
	}

	private updateContent(): void {
		this.logoUrl = this.logo?.translations?.[this.selectedLanguage] || this.logo?.logo || '';

		const templateContent = this.emailTemplateItemDetails.translations?.[this.selectedLanguage]?.content || '';
		const layoutContent = this.layout?.translations?.[this.selectedLanguage]?.content;
		const isLayout = this.layout?._id === this.emailTemplateItemDetails?._id;

		let content = templateContent;
		if (layoutContent && !isLayout) {
			content = layoutContent.replace('${content}', templateContent);
		}

		const logoFullPath = apiPaths.files.getFile.replace('{file_key}', this.logoUrl);
		const logoImgTag = `<img alt='logo' height='auto' src='${logoFullPath}' onerror='this.style.display='none';' class='logo-img' alt='company logo' />`;
		const year = new Date().getFullYear().toString();

		const result = content
			.replace(/\${logo_url}/g, logoImgTag)
			.replace(/\${company_name}/g, this.company_name)
			.replace(/\${year}/g, year);

		this.sanitizedContent = this.sanitizer.bypassSecurityTrustHtml(result);
	}

	exitPreview(): void {
		this.exitPreviewClicked.emit();
	}
}
