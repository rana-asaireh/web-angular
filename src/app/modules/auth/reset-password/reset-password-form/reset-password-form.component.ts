import { Component, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../../../shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '../../../../shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '../../../../shared/components/form-inputs/components/text-box/text-box';
import { EventEmitter } from '@angular/core';

@Component({
    selector: 'hyr-reset-password-form',
    templateUrl: './reset-password-form.component.html',
    styleUrls: ['./reset-password-form.component.scss']
})
export class ResetPasswordFormComponent implements OnInit {
    @Input() isLoading = false;
    @Input() errorMsg = '';
    @Output() formSubmitted = new EventEmitter<any>();
    form: FormGroup = new FormGroup({});
    password: InputBase<string> = new TextBox({
        key: 'password',
        type:'password',
        label: 'ResetPassword.password',
        validation: { required: true },
        config: {hideTopLabel: true}
    });
    confirmPassword: InputBase<string> = new TextBox({
        key: 'confirmPassword',
        type:'password',
        label: 'ResetPassword.confirm_password',
        validation: { required: true },
        config: {hideTopLabel: true}
    });
    formData = {};

    constructor(private inputsGenerator: InputsGeneratorService) {}

    ngOnInit(): void {
        // generate the reset password form
        this.form =this.inputsGenerator.generateFormGroup([this.password, this.confirmPassword]);
    }

    // on submit forget password form will send the data to forget password page
    onSubmit = () => {
        this.formData = this.form.value;
        this.formSubmitted.emit(this.formData);
        this.isLoading = true;
    }
}
