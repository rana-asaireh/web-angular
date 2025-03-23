import './languages/ar.js';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { DEBOUNCE_TIME } from '@shared/constants/general';
import { debounceTime, distinctUntilChanged, pipe, skip, Subject } from 'rxjs';
import { EditorComponent as EditorComponentTiny } from '@tinymce/tinymce-angular';
import { EditorConfig } from '@shared/models/editor.model';
import { EditorService } from '@shared/components/editor/editor.service';

@Component({
	selector: 'hyr-editor',
	templateUrl: './editor.component.html',
	styleUrls: ['./editor.component.scss'],
})
export class EditorComponent implements OnChanges {
	@Output() changed = new EventEmitter<any>();
	@Input() editorData = '';
	@Input() isDisabled = false;
	@Input() customConfigurations?: EditorConfig;
	inputChange: Subject<any> = new Subject<any>();
	data = '';

	config?: EditorComponentTiny['init'];

	constructor(private editorService: EditorService) {}

	ngOnChanges() {
		this.config = this.editorService.getConfig({ editorConfig: this.customConfigurations });
	}

	// emit change input event with the new content
	inputChanged({ value }: { value: string }): void {
         //TODO:: Destroy subscriber on OnDestroy and make sure to subscribe only once
		if (this.inputChange.observers.length === 0) {
			// skip first change as it just initializes the form with empty data
			this.inputChange
				.pipe(skip(1), pipe(debounceTime(DEBOUNCE_TIME), distinctUntilChanged()))
				.subscribe(editorData => {
					this.changed.emit(editorData);
				});
		}
		this.inputChange.next(value);
	}
}
