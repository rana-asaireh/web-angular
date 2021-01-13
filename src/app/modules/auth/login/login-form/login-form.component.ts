import { Component, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../../../shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '../../../../shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '../../../../shared/components/form-inputs/components/text-box/text-box';
import { Checkbox } from '../../../../shared/components/form-inputs/components/checkbox/checkbox';
import { EventEmitter } from '@angular/core';

@Component({
    selector: 'hyr-login-form',
    templateUrl: './login-form.component.html',
    styleUrls: ['./login-form.component.scss']
})
export class LoginFormComponent implements OnInit {
    @Input() isLoading = false;
    @Input() errorMsg = '';
    @Output() formSubmitted = new EventEmitter<any>();
    form: FormGroup = new FormGroup({});
    email: InputBase<string> = new TextBox({
        key: 'email',
        type:'email',
        label: 'Login.EMAIL',
        validation: { required: true }
    });
    password: InputBase<string> = new TextBox({
        key: 'password',
        label: 'Login.PASSWORD',
        type:'password',
        validation: { required: true , min: 5}
    });
    rememberMe: InputBase<boolean> = new Checkbox({
        value: true,
        key: 'rememberMe',
        label: 'Login.REMEMBER_ME',
        config: {hideTopLabel: true},
    });
    formData = {};

    constructor(private inputsGenerator: InputsGeneratorService) {}

    ngOnInit(): void {
        // generate the login form
        this.form =this.inputsGenerator.generateFormGroup([this.email, this.password, this.rememberMe]);
    }

    // on submit login form will send the data to login page
    onSubmit = () => {
        this.formData = this.form.value;
        this.formSubmitted.emit(this.formData);
        this.isLoading = true;
    }
}
