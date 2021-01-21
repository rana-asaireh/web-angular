import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { InputBase } from '../../input-base';
import { FormGroup } from '@angular/forms';
import { HttpClient} from "@angular/common/http"
import { FilePickerComponent } from 'ngx-awesome-uploader';
import { FileUploadAdapter } from './file-upload.adapter';
@Component({
    selector: 'hyr-file-upload',
    templateUrl: './file-upload.component.html',
    styleUrls: ['./file-upload.component.scss']
})
export class FileUploadComponent implements OnInit {
    showDeleteIcon = false;
    adapter = new FileUploadAdapter(this.httpClient);
    @Input() input: InputBase<string>;
    @Input() form: FormGroup = new FormGroup({});
    @Output() inputUpdated = new EventEmitter<any>();
    @ViewChild('uploader', { static: true }) uploader: FilePickerComponent | undefined;

    constructor(public httpClient:HttpClient) {
        this.input = {
            value: '',
            controlType: '',
            key: '',
            label: '',
            placeholder: '',
            validation: {},
            type: '',
            options: [],
            config: {},
        };
    }

    ngOnInit(): void {
    }

    // TODO:: to update functions when integarete with the backend
    fileAdded = (data: any) => {
        console.log(data)
        console.log(this.input)
    }

    fileUploaded = (data: any) => {
        console.log(data)
    }

    getFiles = () => {
        console.log(this.uploader?.files)
    }

    removeFiles = () => {
        if (this.uploader) {
            this.uploader.files = [];
        }
    }

    showUploadFileDialog = () => {
        document.getElementById("dropzoneTemplate")?.click();
    }
}
