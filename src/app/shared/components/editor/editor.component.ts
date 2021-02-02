import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
// @ts-ignore
import * as ClassicEditor from '../../scripts/ckeditor.js';
import { ChangeEvent } from '@ckeditor/ckeditor5-angular';

@Component({
	selector: 'hyr-editor',
	templateUrl: './editor.component.html',
	styleUrls: ['./editor.component.scss'],
})
export class EditorComponent implements OnInit, OnChanges {
	public Editor = ClassicEditor;
	@Output() changed = new EventEmitter<any>();
	@Input() editorData = '';
	data = '';
	@Input() editorConfig = {
		toolbar: {
			items: ['bold', 'italic', 'underline', 'bulletedList', 'insertTable', 'alignment'],
		},
		table: {
			contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells'],
		},
		alignment: {
			options: ['left', 'right', 'center', 'justify'],
		},
	};

	constructor() {}

	ngOnInit(): void {}
	ngOnChanges(): void {}

	// emit change input event with the new content
	inputChanged({ editor }: ChangeEvent): void {
		this.changed.emit(editor.getData());
	}
}
