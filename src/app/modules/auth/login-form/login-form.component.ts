import { Component, OnInit } from '@angular/core';
import { InputBase } from '../../../shared/components/form-inputs/input-base';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '../../../shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '../../../shared/components/form-inputs/components/text-box/text-box';

@Component({
    selector: 'hyr-login-form',
    templateUrl: './login-form.component.html',
    styleUrls: ['./login-form.component.scss']
})
export class LoginFormComponent implements OnInit {

    form: FormGroup = new FormGroup({});
    email: InputBase<string> = new TextBox({
        key: 'email',
        type:'email',
        validation: { required: true }
    });
    password: InputBase<string> = new TextBox({
        key: 'password',
        type:'password'
    });
    payLoad = '';

    constructor(private inputsGenerator: InputsGeneratorService) {}

    ngOnInit(): void {
        this.form =this.inputsGenerator.generateFormGroup([this.email, this.password]);
    }

    onSubmit = () => {
        this.payLoad = JSON.stringify(this.form.getRawValue());
        console.log(this.payLoad);
    }
}
