import './languages/ar.js';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { EditorComponent as EditorComponentTiny } from '@tinymce/tinymce-angular';
import { EditorConfig } from '@shared/models/editor.model';
import { EditorService } from '@shared/components/editor/editor.service';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../form-inputs/input-base.js';

@Component({
	selector: 'hyr-editor',
	templateUrl: './editor.component.html',
	styleUrls: ['./editor.component.scss'],
})
export class EditorComponent implements OnChanges {
	@Output() changed = new EventEmitter<any>();
	@Input() editorData = '';
	@Input() isDisabled = false;
	@Input() formGroup = new FormGroup({});
	@Input() customConfigurations?: EditorConfig;
	@Input() inputSchema?: InputBase;
	data = '';

	config?: EditorComponentTiny['init'];

	constructor(private editorService: EditorService) {}

	ngOnChanges() {
		this.config = this.editorService.getConfig({ editorConfig: this.customConfigurations });
	}

	// emit change input event with the new content
	inputChanged(): void {
		this.changed.emit(this.editorData);
	}
}
