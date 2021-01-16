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
        label: 'reset_password.password',
        validation: { required: true },
        config: {hideTopLabel: true}
    });
    confirmPassword: InputBase<string> = new TextBox({
        key: 'confirmPassword',
        type:'password',
        label: 'reset_password.confirm_password',
        validation: {required: true, shouldMatch: 'password'},
        config: {hideTopLabel: true}
    });
    formData = {};

    constructor(private inputsGenerator: InputsGeneratorService) {}

    ngOnInit(): void {
        // generate the reset password form
        this.form = this.inputsGenerator.generateFormGroup([this.password, this.confirmPassword]);
    }

    // on submit reset password form will send the data to reset password page
    onSubmit = () => {
        this.errorMsg = '';

        if (this.form.controls.confirmPassword.value === this.form.controls.password.value) {
            this.isLoading = true;
            this.formData = this.form.value;
            this.formSubmitted.emit(this.formData);
        }
        else {
            this.errorMsg = 'confirm_not_match_password';
        }
    }
}
