CREATE DATABASE nextcode;

USE nextcode

CREATE TABLE TECNOLOGIA (
ID_tecnologia INT AUTO_INCREMENT PRIMARY KEY,
nome_tecnologia VARCHAR(100) NOT NULL UNIQUE,
tipo_tecnologia VARCHAR(50) NOT NULL
);

CREATE TABLE NIVEL (
ID_nivel INT AUTO_INCREMENT PRIMARY KEY,
nome_nivel VARCHAR(30) NOT NULL
);

CREATE TABLE USUARIO (
ID_usuario INT AUTO_INCREMENT PRIMARY KEY,
nome VARCHAR(100) NOT NULL,
email VARCHAR(150) NOT NULL UNIQUE,
senha VARCHAR(255) NOT NULL,
data_cadastro DATETIME NOT NULL
);

CREATE TABLE TRILHA (
    ID_trilha INT AUTO_INCREMENT PRIMARY KEY,
    ID_tecnologia INT NULL,
    nome_trilha VARCHAR(100) NOT NULL,
    obrigatoria BOOLEAN NOT NULL,

    FOREIGN KEY (ID_tecnologia)
        REFERENCES TECNOLOGIA(ID_tecnologia)
);

CREATE TABLE TRILHA_NIVEL (
    ID_trilha INT NOT NULL,
    ID_nivel INT NOT NULL,

    PRIMARY KEY (ID_trilha, ID_nivel),

    FOREIGN KEY (ID_trilha)
        REFERENCES TRILHA(ID_trilha),

    FOREIGN KEY (ID_nivel)
        REFERENCES NIVEL(ID_nivel)
);

CREATE TABLE USUARIO_TRILHA (
    ID_usuario_trilha INT AUTO_INCREMENT PRIMARY KEY,
    ID_usuario INT NOT NULL,
    ID_trilha INT NOT NULL,
    data_inicio DATETIME NOT NULL,
    status VARCHAR(20) NOT NULL,

    UNIQUE (ID_usuario, ID_trilha),

    FOREIGN KEY (ID_usuario)
        REFERENCES USUARIO(ID_usuario),

    FOREIGN KEY (ID_trilha)
        REFERENCES TRILHA(ID_trilha)
);

CREATE TABLE CONTEUDO (
    ID_conteudo INT AUTO_INCREMENT PRIMARY KEY,
    ID_trilha INT NOT NULL,
    ID_nivel INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    tipo_conteudo VARCHAR(30) NOT NULL,
    ordem INT NOT NULL,

    FOREIGN KEY (ID_trilha, ID_nivel)
        REFERENCES TRILHA_NIVEL(ID_trilha, ID_nivel)
);


CREATE TABLE EXERCICIO (
    ID_exercicio INT AUTO_INCREMENT PRIMARY KEY,
    ID_conteudo INT NOT NULL,
    enunciado TEXT NOT NULL,
    tipo_exercicio VARCHAR(30) NOT NULL,
    dificuldade VARCHAR(20) NOT NULL,

    FOREIGN KEY (ID_conteudo)
        REFERENCES CONTEUDO(id_conteudo)
);

CREATE TABLE TENTATIVA (
    ID_tentativa INT AUTO_INCREMENT PRIMARY KEY,
    ID_usuario INT NOT NULL,
    ID_exercicio INT NOT NULL,
    resposta TEXT NOT NULL,
    acerto BOOLEAN NOT NULL,
    data_tentativa DATETIME NOT NULL,

    FOREIGN KEY (ID_usuario)
        REFERENCES USUARIO(id_usuario),

    FOREIGN KEY (ID_exercicio)
        REFERENCES EXERCICIO(ID_exercicio)
);

CREATE TABLE PROGRESSO (
    ID_progresso INT AUTO_INCREMENT PRIMARY KEY,
    ID_usuario_trilha INT NOT NULL,
    ID_nivel INT NOT NULL,
    conteudos_concluidos INT NOT NULL DEFAULT 0,
    exercicios_concluidos INT NOT NULL DEFAULT 0,
    percentual_conclusao DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    data_atualizacao DATETIME NOT NULL,

    UNIQUE (ID_usuario_trilha, ID_nivel),

    FOREIGN KEY (ID_usuario_trilha)
        REFERENCES USUARIO_TRILHA(ID_usuario_trilha),

    FOREIGN KEY (ID_nivel)
        REFERENCES NIVEL(ID_nivel)
);

