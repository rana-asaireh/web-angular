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
    @Output() formSubmitted = new EventEmitter<any>();
    form: FormGroup = new FormGroup({});
    email: InputBase<string> = new TextBox({
        key: 'email',
        type:'email',
        label: 'Email',
        validation: { required: true }
    });
    password: InputBase<string> = new TextBox({
        key: 'password',
        label: 'Password',
        type:'password',
        validation: { required: true , min: 5}
    });
    rememberMe: InputBase<boolean> = new Checkbox({
        key: 'rememberMe',
        label: 'Remember Me',
        config: {hideTopLabel: true},
    });
    payLoad = '';

    constructor(private inputsGenerator: InputsGeneratorService) {}

    ngOnInit(): void {
        this.form =this.inputsGenerator.generateFormGroup([this.email, this.password, this.rememberMe]);
    }

    onSubmit = () => {
        this.payLoad = this.form.value;
        this.formSubmitted.emit(this.payLoad);
        this.isLoading = true;
        console.log(this.payLoad);
    }
}
