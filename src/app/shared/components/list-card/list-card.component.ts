import { Component, Input, OnInit, Output, EventEmitter, ContentChild, TemplateRef } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
@Component({
	selector: 'hyr-list-card',
	templateUrl: './list-card.component.html',
	styleUrls: ['./list-card.component.scss'],
})
export class ListCardComponent implements OnInit {
	@ContentChild('actionsTemplate') actionsTemplateRef!: TemplateRef<any>;
	@Input() id?: any = null;
	@Input() label: any = null;
	@Input() canDelete = true;
	@Input() canEdit = true;
	@Input() canReorder = false;
	@Input() canRestore = false;
	@Input() isIconCard = false;
	@Input() iconPath = '';
	@Input() deleted = false;
	@Input() canDownload = false;
	@Input() isActive = false;
	@Input() showActiveLabel = false;
	@Input() whiteBackGround = true;
	@Input() createdOn?: string | Date;
	@Input() iconClass?: string;
	@Input() inputType?: string;
	@Output() delete = new EventEmitter();
	@Output() edit = new EventEmitter();
	@Output() download = new EventEmitter();
	apiPaths = apiPaths;
	encodeURIComponent = encodeURIComponent;
	iconError = false;
	icon = '';
	imageLoaded = false;

	ngOnInit(): void {
		this.icon = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.iconPath));
	}
}
