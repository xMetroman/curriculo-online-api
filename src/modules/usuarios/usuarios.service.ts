import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ILike, Repository } from 'typeorm';
import { UsuarioModel } from './usuario.model';
import { InjectRepository } from '@nestjs/typeorm';
import { UsuarioRequestDto } from './dto/usuario_request.dto';
import bcrypt from 'bcrypt';

@Injectable()
export class UsuariosService {
    constructor(
        @InjectRepository(UsuarioModel)
        private readonly usuarioRepository: Repository<UsuarioModel> 
    ){}

    async addUsuario(request: UsuarioRequestDto){
        // TODO: validar se existe usuário cadastrado com mesmo email
        const existeUsuario = await this.usuarioRepository.existsBy({
            email: request.email
        })
        // TODO: Caso exista, emitir um erro de Bad Request
        if(existeUsuario) {
            throw new BadRequestException("Ops! Usuário já cadastrado.")
        }
        // TODO: criptografar a senha 8 - 12
        const hashPassword = await bcrypt.hash(request.senha, 12)
        // TODO: Iremos criar o objeto de usuário
        const usuario = this.usuarioRepository.create({
            email: request.email,
            senha: hashPassword,
            ativo: true
        }) 
        // TODO: Salvar o usuário
        await this.usuarioRepository.save(usuario) 
    }

    async buscarUsuarioPeloId(usuarioId:string): Promise<UsuarioModel> {
        const usuario = await this.usuarioRepository.findOneBy({
            id: usuarioId
        })

        if(!usuario) throw new NotFoundException("Usuario não encontrado!")
        return usuario    
    }
    
    async buscarUsuarioPeloEmail(email:string): Promise<UsuarioModel> {
        const usuario = await this.usuarioRepository.findOneBy({
            email
        })

        if(!usuario) throw new NotFoundException("Usuario não encontrado!")
        return usuario    
    }


}
