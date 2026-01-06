const socket = io();
const chess = new Chess();
const boardElement = document.querySelector(".chessboard");

let draggedPiece = null;
let sourceSquare = null;
let playerRole = null;

const renderBoard = () => {
    const board = chess.board();
    boardElement.innerHTML = "";
    board.forEach((row,rowindex)=>{
        row.forEach((square , squareindex)=>{
            const squareElement = document.createElement("div");
            squareElement.classList.add(
                "square",
                (rowindex + squareindex) % 2 === 0 ? "light" : "dark"
            );
            squareElement.dataset.row = rowindex;
            squareElement.dataset.col = squareindex;

            if(square){
                const pieceElement = document.createElement("div");
                pieceElement.classList.add("piece",
                    square.color ==='w' ? "white" : 'black'
                );
                pieceElement.innerText = getPieceUnicode(square);
                        pieceElement.draggable =
                            playerRole === square.color &&
                            chess.turn() === square.color &&
                            !chess.game_over();





                pieceElement.addEventListener("dragstart", (e) => {
                        if (!pieceElement.draggable) return;

                        draggedPiece = pieceElement;

                        let row = rowindex;
                        let col = squareindex;
                        sourceSquare = { row, col };

                        e.dataTransfer.setData("text/plain", "");
                    });

                pieceElement.addEventListener("dragend",() =>{
                    draggedPiece = null;
                    sourceSquare = null;

                });
                squareElement.appendChild(pieceElement);
            }
            squareElement.addEventListener("dragover", function (e){
                e.preventDefault();

            });
            squareElement.addEventListener("drop", function (e){
                e.preventDefault();

                if(draggedPiece && sourceSquare){
                    let row = parseInt(squareElement.dataset.row);
                    let col = parseInt(squareElement.dataset.col);
                        const targetSource = { row, col };

                    handleMove(sourceSquare,targetSource);
                }
            });
            boardElement.appendChild(squareElement);
        });
    });
    if(playerRole === "b"){
        boardElement.classList.add("flipped")
    }
    else{
        boardElement.classList.remove("flipped")
    }
};

const handleMove = (source , target) => { 
    const move ={
        from : `${String.fromCharCode(97 + source.col)}${8 - source.row}`,
        to : `${String.fromCharCode(97 + target.col)}${8 - target.row}`,
        promotion : "q"
    };

    
    const result = chess.move(move);
    if (result) {
        socket.emit("move", move);
        renderBoard();
    }
};

const getPieceUnicode = (piece) => {
    const unicodePieces = {
        p: "♟", // pawn
        r: "♜", // rook
        n: "♞", // knight
        b: "♝", // bishop
        q: "♛", // queen
        k: "♚", // king
    };

    return unicodePieces[piece.type] || "";
};

socket.on("playerRole", function(role){
    playerRole = role;
    renderBoard();
});

socket.on("spectatorRole", function (){
    playerRole = null;
    renderBoard();
});

socket.on("boardState", function(fen){
    chess.load(fen);
    renderBoard();
});

socket.on("move",function(move){
    chess.move(move);
    renderBoard();
});


renderBoard();