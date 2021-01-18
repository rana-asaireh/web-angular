import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '../../../../shared/components/form-inputs/services/inputs-generator.service';
import { FileUpload } from '../../../../shared/components/form-inputs/components/file-upload/file-upload';

@Component({
    selector: 'hyr-theme-form',
    templateUrl: './theme-form.component.html',
    styleUrls: ['./theme-form.component.scss']
})
export class ThemeFormComponent implements OnInit {
    @Input() isLoading = false;
    @Input() errorMsg = '';
    form: FormGroup = new FormGroup({});
    avatar: InputBase<string> = new FileUpload({
        key: 'avatar',
        label: 'settings.change_logo',
        config: {
            hideTopLabel:true,
            accept: 'image/*'
        }
    });
    primaryColor: InputBase<string> = new TextBox({
        key: 'primaryColor',
        type: 'color',
        value: '#3177f6',
        label: 'primary_color',
        config: {
            hideTopLabel:true,
            classes: 'p-0 border-0'
        }
    });
    secondaryColor: InputBase<string> = new TextBox({
        key: 'secondaryColor',
        type: 'color',
        value:'#594bcd',
        label: 'secondary_color',
        config: {
            hideTopLabel:true,
            classes: 'p-0 border-0'
        }
    });
    headingColor: InputBase<string> = new TextBox({
        key: 'headingColor',
        type: 'color',
        value:'#333333',
        label: 'heading_color',
        config: {
            hideTopLabel:true,
            classes: 'p-0 border-0'
        }
    });
    textColor: InputBase<string> = new TextBox({
        key: 'textColor',
        type: 'color',
        value:'#808d93',
        label: 'text_color',
        config: {
            hideTopLabel:true,
            classes: 'p-0 border-0'
        }
    });
    formData = {};

    constructor(private inputsGenerator: InputsGeneratorService) { }

    ngOnInit(): void {
        this.form = this.inputsGenerator.generateFormGroup([this.primaryColor, this.secondaryColor, this.headingColor, this.textColor, this.avatar]);
    }

    onSubmit = () => {
        this.formData = this.form.value;
        this.isLoading = true;
        this.errorMsg = '';
    }

}
