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
	@Input() editorConfig = {
		fontSize: {
			options: [9, 11, 13, 'default', 17, 19, 21],
		},
		toolbar: {
			items: ['fontSize', 'bold', 'italic', 'underline', 'bulletedList', 'insertTable', 'alignment'],
		},
		table: {
			contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells'],
		},
		alignment: {
			options: ['left', 'right', 'center', 'justify'],
		},
		image: {
			resizeUnit: 'px',
			// Configure the available styles.
			styles: ['alignLeft', 'alignCenter', 'alignRight'],
			// Configure the available image resize options.
			resizeOptions: [
				{
					name: 'resizeImage:original',
					label: 'Original',
					value: null,
				},
				{
					name: 'resizeImage:50',
					label: '100px',
					value: '100',
				},
				{
					name: 'resizeImage:75',
					label: '200px',
					value: '200',
				},
			],
			// buttons as well as the resize buttons.
			toolbar: [
				'imageStyle:alignLeft',
				'imageStyle:alignCenter',
				'imageStyle:alignRight',
				'|',
				'resizeImage',
				'|',
				'imageTextAlternative',
			],
		},
	};
	data = '';
	editor: ClassicEditor;

	constructor() {}

	ngOnInit(): void {}
	ngOnChanges(): void {}

	onReady(editor: ClassicEditor): void {
		this.editor = editor;
	}

	// emit change input event with the new content
	inputChanged({ editor }: ChangeEvent): void {
		this.changed.emit(editor.getData());
	}
}
